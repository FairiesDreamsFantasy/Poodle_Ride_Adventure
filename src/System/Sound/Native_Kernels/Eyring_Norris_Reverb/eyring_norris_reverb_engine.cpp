/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Geometry-Driven Eyring-Norris-Knudsen Reverb Engine (C++20 Implementation)
 */

#include "eyring_norris_reverb_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::sound::reverb {

namespace {
constexpr double kPi = 3.14159265358979323846;

double safeClamp(double v, double lo, double hi) noexcept {
    if (!std::isfinite(v)) {
        return lo;
    }
    return std::clamp(v, lo, hi);
}
} // namespace

float EyringNorrisReverbEngine::sanitizeSample(float v) noexcept {
    if (!std::isfinite(v) || std::fabs(v) < 1e-24f) {
        return 0.0f;
    }
    return std::clamp(v, -2.0f, 2.0f);
}

float EyringNorrisReverbEngine::CombChannel::tick(float x) noexcept {
    const float delayed = buf[idx];
    lpState = sanitizeSample(delayed * (1.0f - damp) + lpState * damp);
    buf[idx] = sanitizeSample(x + lpState * feedback);
    if (++idx >= buf.size()) {
        idx = 0;
    }
    return delayed;
}

float EyringNorrisReverbEngine::AllpassChannel::tick(float x) noexcept {
    const float delayed = buf[idx];
    const float out = sanitizeSample(-x + delayed);
    buf[idx] = sanitizeSample(x + delayed * feedback);
    if (++idx >= buf.size()) {
        idx = 0;
    }
    return out;
}

EyringNorrisReverbEngine::EyringNorrisReverbEngine(double sampleRateHz)
    : sampleRateHz_(safeClamp(sampleRateHz, 22050.0, 192000.0)) {
    static constexpr std::array<double, 4> kCombMs{29.7, 37.1, 41.1, 43.7};
    static constexpr std::array<double, 2> kAllpassMs{5.0, 1.7};

    for (std::size_t i = 0; i < 4; ++i) {
        const auto lenL = std::max<std::size_t>(16, static_cast<std::size_t>(std::llround(kCombMs[i] * 0.001 * sampleRateHz_)));
        const auto lenR = std::max<std::size_t>(16, static_cast<std::size_t>(std::llround((kCombMs[i] + 0.55) * 0.001 * sampleRateHz_)));
        combsL_[i].buf.assign(lenL, 0.0f);
        combsR_[i].buf.assign(lenR, 0.0f);
    }
    for (std::size_t i = 0; i < 2; ++i) {
        const auto lenL = std::max<std::size_t>(8, static_cast<std::size_t>(std::llround(kAllpassMs[i] * 0.001 * sampleRateHz_)));
        const auto lenR = std::max<std::size_t>(8, static_cast<std::size_t>(std::llround((kAllpassMs[i] + 0.25) * 0.001 * sampleRateHz_)));
        allpassL_[i].buf.assign(lenL, 0.0f);
        allpassR_[i].buf.assign(lenR, 0.0f);
    }
}

double EyringNorrisReverbEngine::iso9613AirAbsorptionM(
    double freqHz,
    double tempC,
    double rhPct
) noexcept {
    const double f = safeClamp(freqHz, 63.0, 16000.0);
    const double tK = safeClamp(tempC + 273.15, 240.0, 330.0);
    const double tRel = tK / 293.15;
    const double rh = safeClamp(rhPct, 5.0, 100.0);

    const double cSat = -6.8346 * std::pow(273.16 / tK, 1.261) + 4.6151;
    const double hMol = rh * std::pow(10.0, cSat);

    const double frO = 24.0 + 4.04e4 * hMol * ((0.02 + hMol) / (0.391 + hMol));
    const double frN = std::pow(tRel, -0.5) *
                       (9.0 + 280.0 * hMol * std::exp(-4.170 * (std::pow(tRel, -1.0 / 3.0) - 1.0)));

    const double f2 = f * f;
    const double classic = 1.84e-11 * std::sqrt(tRel);
    const double o2 = 0.01275 * std::exp(-2239.1 / tK) / (frO + f2 / frO);
    const double n2 = 0.1068 * std::exp(-3352.0 / tK) / (frN + f2 / frN);

    const double alphaDbM = 8.686 * f2 * (classic + std::pow(tRel, -2.5) * (o2 + n2));
    return safeClamp(alphaDbM / 4.342944819, 0.0001, 0.08);
}

DerivedReverbProfile EyringNorrisReverbEngine::deriveProfile(
    const RoomCavity& cavity,
    double sampleRateHz
) noexcept {
    DerivedReverbProfile out{};
    const double fs = safeClamp(sampleRateHz, 22050.0, 192000.0);

    const double wM = safeClamp(cavity.widthFt, 4.0, 5000.0) * kFeetToMeters;
    const double lM = safeClamp(cavity.lengthFt, 4.0, 5000.0) * kFeetToMeters;
    const double hM = safeClamp(cavity.ceilingFt, 7.0, 200.0) * kFeetToMeters;

    const double vol = wM * lM * hM;
    const double sFloor = wM * lM;
    const double sWalls = 2.0 * (wM + lM) * hM;
    const double sTotal = 2.0 * sFloor + sWalls;

    const double aFloor = safeClamp(cavity.floorAlpha, 0.01, 0.99);
    double aCeil = safeClamp(cavity.ceilingAlpha, 0.01, 0.99);
    double aWall = safeClamp(cavity.wallAlpha, 0.01, 0.99);

    if (cavity.enclosure == AcousticEnclosure::OutdoorCourtyard) {
        aCeil = 0.99;
        aWall = safeClamp(aWall + 0.55, 0.65, 0.98);
    }

    const double alphaBar = safeClamp((sFloor * aFloor + sFloor * aCeil + sWalls * aWall) / sTotal, 0.015, 0.985);
    const double mAir = iso9613AirAbsorptionM(2000.0, cavity.temperatureC, cavity.relativeHumidityPct);

    out.volumeM3 = vol;
    out.surfaceAreaM2 = sTotal;
    out.meanAbsorption = alphaBar;
    out.airAttenuationM = mAir;

    if (cavity.enclosure == AcousticEnclosure::OpenPorch ||
        cavity.enclosure == AcousticEnclosure::Archway ||
        cavity.enclosure == AcousticEnclosure::MeditationHall) {
        out.bypassDryZone = true;
        out.wetGain = 0.0;
        out.dryGain = 1.0;
        out.hfDampingHz = safeClamp(0.42 * fs, 1000.0, 18000.0);
        return out;
    }

    const double denom = -sTotal * std::log(1.0 - alphaBar) + 4.0 * mAir * vol;
    double rt60 = safeClamp(denom > 1e-6 ? (0.161 * vol) / denom : 0.35, 0.08, 6.5);

    const double roomConst = (sTotal * alphaBar) / (1.0 - alphaBar);
    const double critDist = 0.141 * std::sqrt(1.6 * roomConst);
    const double rList = safeClamp(cavity.listenerDistanceM, 0.6, 40.0);
    const double revRatio = (rList * rList) / (critDist * critDist + rList * rList);
    double wet = safeClamp(0.10 + 0.48 * revRatio, 0.04, 0.58);

    if (cavity.enclosure == AcousticEnclosure::OutdoorCourtyard) {
        wet *= 0.28;
        rt60 = safeClamp(rt60 * 0.45, 0.08, 0.85);
    }

    const double mfpM = (4.0 * vol) / sTotal;
    out.preDelaySec = safeClamp((0.5 * mfpM) / kSpeedOfSoundMs, 0.004, 0.065);

    const double wRefl = std::sqrt(1.0 - aWall);
    const double fRefl = std::sqrt(1.0 - aFloor);
    const double cRefl = std::sqrt(1.0 - aCeil);
    const std::array<double, 6> dists{0.50 * wM, 0.62 * wM, 0.50 * lM, 0.68 * lM, 0.85 * hM, 1.15 * hM};
    const std::array<double, 6> refls{wRefl, wRefl, wRefl, wRefl, fRefl, cRefl};
    const std::array<double, 6> pans{-0.75, 0.75, -0.35, 0.35, 0.0, 0.12};

    for (std::size_t i = 0; i < 6; ++i) {
        const double d = safeClamp(dists[i], 1.2, 65.0);
        out.earlyTaps[i] = EarlyReflectionTap{
            d / kSpeedOfSoundMs,
            safeClamp((refls[i] * std::exp(-0.5 * mAir * d)) / (1.0 + 0.25 * d), 0.01, 0.65),
            pans[i]
        };
    }

    out.rt60Sec = rt60;
    out.roomConstantM2 = roomConst;
    out.criticalDistanceM = critDist;
    out.wetGain = wet;
    out.dryGain = std::sqrt(1.0 - 0.5 * wet * wet);
    out.schroederFeedback = safeClamp(std::pow(10.0, (-3.0 * 0.037) / rt60), 0.12, kMaxBiboFeedback);
    out.hfDampingHz = safeClamp(11500.0 * std::exp(-18.0 * mAir) * (1.0 - 0.35 * alphaBar), 1400.0, 0.44 * fs);
    return out;
}

void EyringNorrisReverbEngine::configure(const DerivedReverbProfile& profile) noexcept {
    bypassed_ = profile.bypassDryZone;
    wetGain_ = static_cast<float>(safeClamp(profile.wetGain, 0.0, 0.85));
    dryGain_ = static_cast<float>(safeClamp(profile.dryGain, 0.0, 1.0));
    const auto damp = static_cast<float>(safeClamp(std::exp((-2.0 * kPi * profile.hfDampingHz) / sampleRateHz_), 0.02, 0.94));
    const double rt60 = safeClamp(profile.rt60Sec, 0.08, 6.5);

    for (std::size_t i = 0; i < 4; ++i) {
        const double tauL = static_cast<double>(combsL_[i].buf.size()) / sampleRateHz_;
        const double tauR = static_cast<double>(combsR_[i].buf.size()) / sampleRateHz_;
        combsL_[i].feedback = bypassed_ ? 0.0f : static_cast<float>(safeClamp(std::pow(10.0, (-3.0 * tauL) / rt60), 0.0, kMaxBiboFeedback));
        combsR_[i].feedback = bypassed_ ? 0.0f : static_cast<float>(safeClamp(std::pow(10.0, (-3.0 * tauR) / rt60), 0.0, kMaxBiboFeedback));
        combsL_[i].damp = damp;
        combsR_[i].damp = damp;
    }
}

void EyringNorrisReverbEngine::reset() noexcept {
    for (auto& c : combsL_) { std::fill(c.buf.begin(), c.buf.end(), 0.0f); c.idx = 0; c.lpState = 0.0f; }
    for (auto& c : combsR_) { std::fill(c.buf.begin(), c.buf.end(), 0.0f); c.idx = 0; c.lpState = 0.0f; }
    for (auto& a : allpassL_) { std::fill(a.buf.begin(), a.buf.end(), 0.0f); a.idx = 0; }
    for (auto& a : allpassR_) { std::fill(a.buf.begin(), a.buf.end(), 0.0f); a.idx = 0; }
}

void EyringNorrisReverbEngine::processStereo(
    const float* inLeft,
    const float* inRight,
    float* outLeft,
    float* outRight,
    std::size_t frames
) noexcept {
    if (!inLeft || !inRight || !outLeft || !outRight) {
        return;
    }
    if (bypassed_ || wetGain_ <= 1e-6f) {
        for (std::size_t n = 0; n < frames; ++n) {
            outLeft[n] = sanitizeSample(inLeft[n]);
            outRight[n] = sanitizeSample(inRight[n]);
        }
        return;
    }
    for (std::size_t n = 0; n < frames; ++n) {
        const float xl = sanitizeSample(inLeft[n]);
        const float xr = sanitizeSample(inRight[n]);
        const float feed = 0.25f * (xl + xr);

        float sumL = 0.0f;
        float sumR = 0.0f;
        for (std::size_t i = 0; i < 4; ++i) {
            sumL += combsL_[i].tick(feed);
            sumR += combsR_[i].tick(feed);
        }
        for (std::size_t i = 0; i < 2; ++i) {
            sumL = allpassL_[i].tick(sumL);
            sumR = allpassR_[i].tick(sumR);
        }

        outLeft[n] = sanitizeSample(xl * dryGain_ + sumL * wetGain_);
        outRight[n] = sanitizeSample(xr * dryGain_ + sumR * wetGain_);
    }
}

bool EyringNorrisReverbEngine::isBypassed() const noexcept { return bypassed_; }
double EyringNorrisReverbEngine::sampleRate() const noexcept { return sampleRateHz_; }

} // namespace pra::sound::reverb

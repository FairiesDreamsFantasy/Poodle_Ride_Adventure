/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Psychoacoustics & YIN Pitch Tracker Kernel (C++20)
 */
#include "psychoacoustics.hpp"

#include <algorithm>
#include <cmath>
#include <vector>

namespace pra::sound::psychoacoustics {

namespace {
constexpr std::array<double, kIso226Points> kIso226Freq = {
    20.0, 25.0, 31.5, 40.0, 50.0, 63.0, 80.0, 100.0, 125.0, 160.0,
    200.0, 250.0, 315.0, 400.0, 500.0, 630.0, 800.0, 1000.0, 1250.0, 1600.0,
    2000.0, 2500.0, 3150.0, 4000.0, 5000.0, 6300.0, 8000.0, 10000.0, 12500.0
};

constexpr std::array<double, kIso226Points> kIso226Af = {
    0.532, 0.506, 0.480, 0.455, 0.432, 0.409, 0.387, 0.367, 0.349, 0.330,
    0.315, 0.301, 0.288, 0.276, 0.267, 0.259, 0.253, 0.250, 0.246, 0.244,
    0.243, 0.243, 0.243, 0.242, 0.242, 0.245, 0.254, 0.271, 0.301
};

constexpr std::array<double, kIso226Points> kIso226Lu = {
    -31.6, -27.2, -23.0, -19.1, -15.9, -13.0, -10.3, -8.1, -6.2, -4.5,
    -3.1, -2.0, -1.1, -0.4, 0.0, 0.3, 0.5, 0.0, -2.7, -4.1,
    -1.0, 1.7, 2.5, 1.2, -2.1, -7.1, -11.2, -10.7, -3.1
};

constexpr std::array<double, kIso226Points> kIso226Tf = {
    78.5, 68.7, 59.5, 51.1, 44.0, 37.5, 31.5, 26.5, 22.1, 17.9,
    14.4, 11.4, 8.6, 6.2, 4.4, 3.0, 2.2, 2.4, 3.5, 1.7,
    -1.3, -4.2, -6.0, -5.4, -1.5, 6.0, 12.6, 13.9, 12.3
};

constexpr std::array<double, kBarkBands> kBarkCentersHz = {
    50.0, 150.0, 250.0, 350.0, 450.0, 570.0, 700.0, 840.0,
    1000.0, 1170.0, 1370.0, 1600.0, 1850.0, 2150.0, 2500.0, 2900.0,
    3400.0, 4000.0, 4800.0, 5800.0, 7000.0, 8500.0, 10500.0, 13500.0
};

double iso226AtIndex(std::size_t idx, double phon) noexcept {
    const double af = kIso226Af[idx];
    const double lu = kIso226Lu[idx];
    const double tf = kIso226Tf[idx];
    const double ln = std::clamp(phon, 0.0, 90.0);
    double bf = 4.47e-3 * (std::pow(10.0, 0.025 * ln) - 1.15)
              + std::pow(0.4 * std::pow(10.0, ((tf + lu) / 10.0) - 9.0), af);
    if (bf <= 1e-12) bf = 1e-12;
    return (10.0 / af) * std::log10(bf) - lu + 94.0;
}
} // namespace

double hzToBark(double hz) noexcept {
    if (!std::isfinite(hz) || hz <= 0.0) return 0.0;
    const double u = hz / 7500.0;
    return 13.0 * std::atan(0.00076 * hz) + 3.5 * std::atan(u * u);
}

double barkToHz(double bark) noexcept {
    const double b = std::clamp(std::isfinite(bark) ? bark : 0.0, 0.0, 24.5);
    double hz = std::max(1.0, 600.0 * std::sinh(b / 6.0));
    for (int iter = 0; iter < 8; ++iter) {
        const double f = hzToBark(hz) - b;
        const double u = hz / 7500.0;
        const double df = 0.00988 / (1.0 + (0.00076 * hz) * (0.00076 * hz))
                        + (7.0 * u / 7500.0) / (1.0 + u * u * u * u);
        if (std::fabs(df) < 1e-12) break;
        const double next = hz - f / df;
        hz = (next > 0.0) ? next : (hz * 0.5);
    }
    return hz;
}

double hzToErbRate(double hz) noexcept {
    if (!std::isfinite(hz) || hz <= 0.0) return 0.0;
    return 21.4 * std::log10(1.0 + 0.00437 * hz);
}

double erbRateToHz(double erbRate) noexcept {
    const double e = std::clamp(std::isfinite(erbRate) ? erbRate : 0.0, 0.0, 45.0);
    return (std::pow(10.0, e / 21.4) - 1.0) / 0.00437;
}

double erbBandwidthHz(double hz) noexcept {
    const double f = (std::isfinite(hz) && hz > 0.0) ? hz : 0.0;
    return 24.7 * (0.00437 * f + 1.0);
}

double hzToMel(double hz) noexcept {
    if (!std::isfinite(hz) || hz <= 0.0) return 0.0;
    return 2595.0 * std::log10(1.0 + hz / 700.0);
}

double melToHz(double mel) noexcept {
    const double m = (std::isfinite(mel) && mel > 0.0) ? mel : 0.0;
    return 700.0 * (std::pow(10.0, m / 2595.0) - 1.0);
}

double iso226SplForPhon(double freqHz, double phon) noexcept {
    const double f = std::clamp(std::isfinite(freqHz) ? freqHz : 1000.0,
                                kIso226Freq.front(), kIso226Freq.back());
    std::size_t lo = 0;
    for (std::size_t i = 0; i + 1 < kIso226Points; ++i) {
        if (f >= kIso226Freq[i] && f <= kIso226Freq[i + 1]) {
            lo = i;
            break;
        }
    }
    const double l0 = std::log(kIso226Freq[lo]);
    const double l1 = std::log(kIso226Freq[lo + 1]);
    const double t = (l1 > l0) ? ((std::log(f) - l0) / (l1 - l0)) : 0.0;
    return std::lerp(iso226AtIndex(lo, phon), iso226AtIndex(lo + 1, phon), t);
}

double iso226EqualLoudnessGainDb(double freqHz, double refPhon) noexcept {
    return iso226SplForPhon(1000.0, refPhon) - iso226SplForPhon(freqHz, refPhon);
}

double phonToSone(double phon) noexcept {
    const double p = std::clamp(std::isfinite(phon) ? phon : 0.0, 0.0, 120.0);
    return (p >= 40.0) ? std::pow(2.0, (p - 40.0) / 10.0) : std::pow(p / 40.0, 2.642);
}

double soneToPhon(double sone) noexcept {
    if (!std::isfinite(sone) || sone <= 0.0) return 0.0;
    return (sone >= 1.0) ? (40.0 + 10.0 * std::log2(sone)) : (40.0 * std::pow(sone, 1.0 / 2.642));
}

double schroederSpreadingDb(double dzBark) noexcept {
    const double dz = std::clamp(std::isfinite(dzBark) ? dzBark : 0.0, -24.0, 24.0) + 0.474;
    return 15.81 + 7.5 * dz - 17.5 * std::sqrt(1.0 + dz * dz);
}

MaskingProfile computeBarkMasking(
    const std::array<double, kBarkBands>& bandEnergyLinear,
    double absoluteOffsetDb) noexcept {
    MaskingProfile out{};
    std::array<double, kBarkBands> spreadLinear{};

    for (std::size_t i = 0; i < kBarkBands; ++i) {
        const double e = (std::isfinite(bandEnergyLinear[i]) && bandEnergyLinear[i] > 1e-18)
                       ? bandEnergyLinear[i] : 1e-18;
        out.bandPowerDb[i] = 10.0 * std::log10(e) + absoluteOffsetDb;
    }
    for (std::size_t j = 0; j < kBarkBands; ++j) {
        const double ej = (std::isfinite(bandEnergyLinear[j]) && bandEnergyLinear[j] > 0.0)
                        ? bandEnergyLinear[j] : 0.0;
        for (std::size_t i = 0; i < kBarkBands; ++i) {
            const double sp = schroederSpreadingDb(static_cast<double>(i) - static_cast<double>(j));
            spreadLinear[i] += ej * std::pow(10.0, sp / 10.0);
        }
    }

    double totalSone = 0.0;
    for (std::size_t i = 0; i < kBarkBands; ++i) {
        const double maskDb = 10.0 * std::log10(std::max(1e-18, spreadLinear[i]))
                            + absoluteOffsetDb - 14.5;
        const double absThr = iso226SplForPhon(kBarkCentersHz[i], 3.0);
        const double thr = std::max(maskDb, absThr);
        out.thresholdDb[i] = thr;
        out.smrDb[i] = out.bandPowerDb[i] - thr;
        if (const double excess = out.bandPowerDb[i] - absThr; excess > 0.0) {
            totalSone += phonToSone(std::clamp(excess, 0.0, 90.0)) / 24.0;
        }
    }
    out.totalLoudnessSone = totalSone;
    return out;
}

PitchEstimate estimatePitchYin(
    std::span<const double> samples,
    double sampleRate,
    double minHz,
    double maxHz,
    double threshold) {
    PitchEstimate est{};
    if (samples.size() < 64) return est;

    const double sr = std::clamp(sampleRate, 8000.0, 192000.0);
    const double fLo = std::clamp(minHz, 30.0, sr * 0.25);
    const double fHi = std::clamp(maxHz, fLo + 10.0, sr * 0.45);
    const double thr = std::clamp(threshold, 0.02, 0.50);

    const std::size_t half = samples.size() / 2;
    const std::size_t tauMin = std::max<std::size_t>(2, static_cast<std::size_t>(std::floor(sr / fHi)));
    const std::size_t tauMax = std::min<std::size_t>(half - 1, static_cast<std::size_t>(std::ceil(sr / fLo)));
    if (tauMin >= tauMax) return est;

    std::vector<double> cmnd(tauMax + 1, 1.0);
    double runningSum = 0.0;
    for (std::size_t tau = 1; tau <= tauMax; ++tau) {
        double s = 0.0;
        for (std::size_t j = 0; j < half; ++j) {
            const double d = samples[j] - samples[j + tau];
            s += d * d;
        }
        runningSum += s;
        cmnd[tau] = (runningSum > 1e-18) ? (s * static_cast<double>(tau) / runningSum) : 1.0;
    }

    std::size_t bestTau = 0;
    for (std::size_t tau = tauMin; tau <= tauMax; ++tau) {
        if (cmnd[tau] < thr) {
            while (tau + 1 <= tauMax && cmnd[tau + 1] < cmnd[tau]) ++tau;
            bestTau = tau;
            est.voiced = true;
            break;
        }
    }
    if (bestTau == 0) {
        double minVal = 2.0;
        for (std::size_t tau = tauMin; tau <= tauMax; ++tau) {
            if (cmnd[tau] < minVal) {
                minVal = cmnd[tau];
                bestTau = tau;
            }
        }
        est.voiced = minVal < thr * 1.5;
    }

    double refinedTau = static_cast<double>(bestTau);
    if (bestTau > tauMin && bestTau < tauMax) {
        const double s0 = cmnd[bestTau - 1];
        const double s1 = cmnd[bestTau];
        const double s2 = cmnd[bestTau + 1];
        const double denom = 2.0 * (2.0 * s1 - s2 - s0);
        if (std::fabs(denom) > 1e-12) {
            const double shift = (s0 - s2) / denom;
            if (std::fabs(shift) <= 0.5) refinedTau += shift;
        }
    }

    est.frequencyHz = (refinedTau > 0.0) ? (sr / refinedTau) : 0.0;
    est.aperiodicity = std::clamp(cmnd[bestTau], 0.0, 1.0);
    est.confidence = 1.0 - est.aperiodicity;
    return est;
}

double spectralFlatnessTonality(std::span<const double> magSq) noexcept {
    if (magSq.empty()) return 0.0;
    double logSum = 0.0;
    double linSum = 0.0;
    for (double x : magSq) {
        const double v = (std::isfinite(x) && x > 1e-18) ? x : 1e-18;
        logSum += std::log(v);
        linSum += v;
    }
    const double n = static_cast<double>(magSq.size());
    const double geo = std::exp(logSum / n);
    const double arith = linSum / n;
    if (arith <= 1e-18) return 0.0;
    return std::clamp((10.0 * std::log10(geo / arith)) / -60.0, 0.0, 1.0);
}

} // namespace pra::sound::psychoacoustics

/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Deterministic 32-Bus Audio Mixer & Graph Kernel (C++20)
 */
#include "voice_mixer.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>
#include <queue>

namespace pra::sound::mixer {

double sanitize(double x) noexcept {
    if (!std::isfinite(x) || std::fabs(x) < 1e-24) return 0.0;
    return x;
}

double dbToLinear(double db) noexcept {
    if (!std::isfinite(db) || db <= -144.0) return 0.0;
    return std::pow(10.0, std::clamp(db, -144.0, 36.0) / 20.0);
}

double linearToDb(double lin) noexcept {
    if (!std::isfinite(lin) || lin <= 1e-7) return -140.0;
    return 20.0 * std::log10(lin);
}

double timeConstantCoeff(double timeSec, double sampleRate) noexcept {
    const double sr = std::clamp(sampleRate, 8000.0, 192000.0);
    if (!std::isfinite(timeSec) || timeSec <= 1e-6) return 1.0;
    return 1.0 - std::exp(-1.0 / (timeSec * sr));
}

std::pair<double, double> equalPowerPan(double pan) noexcept {
    const double p = std::clamp(sanitize(pan), -1.0, 1.0);
    const double theta = (p + 1.0) * (std::numbers::pi * 0.25);
    return {std::cos(theta), std::sin(theta)};
}

std::pair<double, double> equalPowerCrossfade(double xfade) noexcept {
    const double x = std::clamp(sanitize(xfade), 0.0, 1.0);
    const double theta = x * (std::numbers::pi * 0.5);
    return {std::cos(theta), std::sin(theta)};
}

double softClipTanh(double x, double drive) noexcept {
    const double c = sanitize(x);
    const double d = std::clamp(sanitize(drive), 0.25, 12.0);
    const double norm = std::tanh(d);
    return (std::fabs(norm) < 1e-9) ? c : (std::tanh(c * d) / norm);
}

void SmoothParam::init(double initial, double timeSec, double sampleRate, double lo, double hi) noexcept {
    minVal = lo;
    maxVal = hi;
    const double v = std::clamp(sanitize(initial), lo, hi);
    current = v;
    target = v;
    coeff = timeConstantCoeff(timeSec, sampleRate);
}

void SmoothParam::setTarget(double value) noexcept {
    target = std::clamp(sanitize(value), minVal, maxVal);
}

double SmoothParam::step() noexcept {
    const double delta = target - current;
    if (std::fabs(delta) < 1e-12) {
        current = target;
    } else {
        current += delta * coeff;
    }
    return sanitize(current);
}

void BusMeter::update(double l, double r) noexcept {
    const double al = std::fabs(l);
    const double ar = std::fabs(r);
    if (al > 1.0 || ar > 1.0) ++clipSamples;
    peakL = sanitize(peakL + (al - peakL) * ((al > peakL) ? attackCoeff : releaseCoeff));
    peakR = sanitize(peakR + (ar - peakR) * ((ar > peakR) ? attackCoeff : releaseCoeff));
    rmsSqL = sanitize(rmsSqL + (l * l - rmsSqL) * releaseCoeff);
    rmsSqR = sanitize(rmsSqR + (r * r - rmsSqR) * releaseCoeff);
}

std::pair<double, double> BusMeter::peakDb() const noexcept {
    return {linearToDb(peakL), linearToDb(peakR)};
}

std::pair<double, double> BusMeter::rmsDb() const noexcept {
    return {linearToDb(std::sqrt(std::max(0.0, rmsSqL))),
            linearToDb(std::sqrt(std::max(0.0, rmsSqR)))};
}

AudioGraphMixer::AudioGraphMixer(double sampleRate, int maxVoices)
    : sampleRate_(std::clamp(sampleRate, 8000.0, 192000.0)),
      maxVoices_(std::clamp(maxVoices, 4, kMaxVoices)) {
    for (auto& b : buses_) {
        b.faderGain.init(1.0, 0.010, sampleRate_, 0.0, 8.0);
        b.pan.init(0.0, 0.010, sampleRate_, -1.0, 1.0);
        b.meter.attackCoeff = timeConstantCoeff(0.002, sampleRate_);
        b.meter.releaseCoeff = timeConstantCoeff(0.250, sampleRate_);
    }

    buses_[0].active = true;
    buses_[0].parentBus = -1;
    buses_[0].softClipEnabled = true;
    buses_[0].softClipDrive = 1.25;

    for (int i = 1; i <= static_cast<int>(BusId::BabylonianIsolated); ++i) {
        buses_[static_cast<std::size_t>(i)].active = true;
        buses_[static_cast<std::size_t>(i)].parentBus = 0;
    }
    rebuildTopology();
}

bool AudioGraphMixer::configureBus(int busId, int parentBus, double gainDb, double pan, bool softClip) {
    if (busId < 0 || busId >= kMaxBuses) return false;
    if (busId == 0 && parentBus >= 0) return false;
    if (parentBus >= kMaxBuses || parentBus == busId) return false;

    auto& b = buses_[static_cast<std::size_t>(busId)];
    b.active = true;
    b.parentBus = parentBus;
    b.softClipEnabled = softClip;
    b.faderGain.setTarget(dbToLinear(gainDb));
    b.pan.setTarget(pan);
    return rebuildTopology();
}

bool AudioGraphMixer::addSend(int srcBus, int dstBus, double gainDb, bool preFader) {
    if (srcBus < 0 || srcBus >= kMaxBuses || dstBus < 0 || dstBus >= kMaxBuses || srcBus == dstBus) {
        return false;
    }
    if (srcBus == static_cast<int>(BusId::BabylonianIsolated) &&
        dstBus == static_cast<int>(BusId::EnvironmentReverb)) {
        return false;
    }
    buses_[static_cast<std::size_t>(srcBus)].sends.push_back(BusSend{dstBus, dbToLinear(gainDb), preFader});
    return rebuildTopology();
}

bool AudioGraphMixer::rebuildTopology() {
    std::array<int, kMaxBuses> inDeg{};
    int activeTotal = 0;

    for (int i = 0; i < kMaxBuses; ++i) {
        const auto& b = buses_[static_cast<std::size_t>(i)];
        if (!b.active) continue;
        ++activeTotal;
        if (b.parentBus >= 0 && b.parentBus < kMaxBuses &&
            buses_[static_cast<std::size_t>(b.parentBus)].active) {
            ++inDeg[static_cast<std::size_t>(b.parentBus)];
        }
        for (const auto& s : b.sends) {
            if (s.targetBus >= 0 && s.targetBus < kMaxBuses &&
                buses_[static_cast<std::size_t>(s.targetBus)].active) {
                ++inDeg[static_cast<std::size_t>(s.targetBus)];
            }
        }
    }

    std::queue<int> q;
    for (int i = 0; i < kMaxBuses; ++i) {
        if (buses_[static_cast<std::size_t>(i)].active && inDeg[static_cast<std::size_t>(i)] == 0) {
            q.push(i);
        }
    }

    topoOrder_.clear();
    while (!q.empty()) {
        const int u = q.front();
        q.pop();
        topoOrder_.push_back(u);
        const auto& b = buses_[static_cast<std::size_t>(u)];
        if (b.parentBus >= 0 && b.parentBus < kMaxBuses &&
            buses_[static_cast<std::size_t>(b.parentBus)].active) {
            if (--inDeg[static_cast<std::size_t>(b.parentBus)] == 0) q.push(b.parentBus);
        }
        for (const auto& s : b.sends) {
            if (s.targetBus >= 0 && s.targetBus < kMaxBuses &&
                buses_[static_cast<std::size_t>(s.targetBus)].active) {
                if (--inDeg[static_cast<std::size_t>(s.targetBus)] == 0) q.push(s.targetBus);
            }
        }
    }
    return static_cast<int>(topoOrder_.size()) == activeTotal;
}

void AudioGraphMixer::clearAccumulators() noexcept {
    for (auto& b : buses_) {
        b.accumL = 0.0;
        b.accumR = 0.0;
    }
}

void AudioGraphMixer::injectBus(int busId, double l, double r) noexcept {
    if (busId < 0 || busId >= kMaxBuses) return;
    auto& b = buses_[static_cast<std::size_t>(busId)];
    if (!b.active) return;
    b.accumL += sanitize(l);
    b.accumR += sanitize(r);
}

std::pair<double, double> AudioGraphMixer::processFrame() noexcept {
    bool anySolo = false;
    for (int i = 1; i < kMaxBuses; ++i) {
        if (buses_[static_cast<std::size_t>(i)].active && buses_[static_cast<std::size_t>(i)].solo) {
            anySolo = true;
            break;
        }
    }

    for (const int id : topoOrder_) {
        auto& b = buses_[static_cast<std::size_t>(id)];
        const double inL = sanitize(b.accumL);
        const double inR = sanitize(b.accumR);

        for (const auto& s : b.sends) {
            if (s.preFader) {
                buses_[static_cast<std::size_t>(s.targetBus)].accumL += inL * s.gain;
                buses_[static_cast<std::size_t>(s.targetBus)].accumR += inR * s.gain;
            }
        }

        const double gain = b.faderGain.step();
        const auto [pl, pr] = equalPowerPan(b.pan.step());
        const bool audible = !b.muted && (id == 0 || !anySolo || b.solo);

        double outL = audible ? (inL * gain * pl * std::numbers::sqrt2) : 0.0;
        double outR = audible ? (inR * gain * pr * std::numbers::sqrt2) : 0.0;

        if (b.softClipEnabled) {
            outL = softClipTanh(outL, b.softClipDrive);
            outR = softClipTanh(outR, b.softClipDrive);
        }

        b.outL = sanitize(outL);
        b.outR = sanitize(outR);
        b.meter.update(b.outL, b.outR);

        for (const auto& s : b.sends) {
            if (!s.preFader) {
                buses_[static_cast<std::size_t>(s.targetBus)].accumL += b.outL * s.gain;
                buses_[static_cast<std::size_t>(s.targetBus)].accumR += b.outR * s.gain;
            }
        }

        if (b.parentBus >= 0 && b.parentBus < kMaxBuses) {
            buses_[static_cast<std::size_t>(b.parentBus)].accumL += b.outL;
            buses_[static_cast<std::size_t>(b.parentBus)].accumR += b.outR;
        }
    }

    return {buses_[0].outL, buses_[0].outR};
}

int AudioGraphMixer::allocateVoice(std::uint32_t voiceId, int busId, int priority,
                                   double rmsLevel, bool isProtectedCrafted) {
    if (busId < 0 || busId >= kMaxBuses) return -1;
    int freeSlot = -1;
    for (int i = 0; i < maxVoices_; ++i) {
        auto& v = voices_[static_cast<std::size_t>(i)];
        if (v.active && v.voiceId == voiceId) {
            v.busId = busId;
            v.priority = priority;
            v.rmsLevel = sanitize(rmsLevel);
            v.ageSec = 0.0;
            return i;
        }
        if (!v.active && freeSlot < 0) freeSlot = i;
    }

    if (freeSlot >= 0) {
        auto& v = voices_[static_cast<std::size_t>(freeSlot)];
        v = VoiceSlot{voiceId, true, busId, priority, 0.0, sanitize(rmsLevel), isProtectedCrafted};
        return freeSlot;
    }

    int victim = -1;
    double bestScore = 1e30;
    for (int i = 0; i < maxVoices_; ++i) {
        const auto& v = voices_[static_cast<std::size_t>(i)];
        if (v.isProtectedCrafted && !isProtectedCrafted) continue;
        if (v.priority > priority) continue;
        const double score = static_cast<double>(v.priority) * 100.0 + v.rmsLevel * 20.0 - v.ageSec * 2.0;
        if (score < bestScore) {
            bestScore = score;
            victim = i;
        }
    }
    if (victim < 0) return -2;
    voices_[static_cast<std::size_t>(victim)] =
        VoiceSlot{voiceId, true, busId, priority, 0.0, sanitize(rmsLevel), isProtectedCrafted};
    return victim;
}

void AudioGraphMixer::advanceVoices(double dtSec) noexcept {
    if (!std::isfinite(dtSec) || dtSec <= 0.0) return;
    for (int i = 0; i < maxVoices_; ++i) {
        auto& v = voices_[static_cast<std::size_t>(i)];
        if (v.active) v.ageSec += dtSec;
    }
}

bool AudioGraphMixer::releaseVoice(std::uint32_t voiceId) noexcept {
    for (int i = 0; i < maxVoices_; ++i) {
        auto& v = voices_[static_cast<std::size_t>(i)];
        if (v.active && v.voiceId == voiceId) {
            v.active = false;
            return true;
        }
    }
    return false;
}

int AudioGraphMixer::activeVoiceCount() const noexcept {
    int count = 0;
    for (int i = 0; i < maxVoices_; ++i) {
        if (voices_[static_cast<std::size_t>(i)].active) ++count;
    }
    return count;
}

const BusNode& AudioGraphMixer::bus(int busId) const noexcept {
    return buses_[static_cast<std::size_t>(std::clamp(busId, 0, kMaxBuses - 1))];
}

} // namespace pra::sound::mixer

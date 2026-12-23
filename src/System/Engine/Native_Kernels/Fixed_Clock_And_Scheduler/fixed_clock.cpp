/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler, xoshiro256** PRNG & Resource Budgeter (C++20)
 */
#include "fixed_clock.hpp"

#include <algorithm>
#include <bit>
#include <cmath>
#include <numbers>

namespace pra::engine::clock {

namespace {
std::uint64_t splitmix64(std::uint64_t& state) noexcept {
    std::uint64_t z = (state += 0x9e3779b97f4a7c15ULL);
    z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9ULL;
    z = (z ^ (z >> 27)) * 0x94d049bb133111ebULL;
    return z ^ (z >> 31);
}
} // namespace

FixedClock::FixedClock(double fixedDtSec) noexcept
    : fixedDtSec_((std::isfinite(fixedDtSec) && fixedDtSec >= 0.001 && fixedDtSec <= 0.1)
                  ? fixedDtSec : (1.0 / 60.0)) {}

void FixedClock::setPaused(bool paused) noexcept {
    paused_ = paused;
    if (paused_) { accumulatorSec_ = 0.0; alpha_ = 0.0; }
}

int FixedClock::advance(double rawFrameDtSec) noexcept {
    if (paused_ || !std::isfinite(rawFrameDtSec) || rawFrameDtSec <= 0.0) return 0;
    accumulatorSec_ += std::min(rawFrameDtSec, maxFrameDtSec_);
    int steps = 0;
    while (accumulatorSec_ >= fixedDtSec_ && steps < maxSubsteps_) {
        accumulatorSec_ -= fixedDtSec_;
        simTimeSec_ += fixedDtSec_;
        ++tickCount_;
        ++steps;
    }
    if (accumulatorSec_ > fixedDtSec_) accumulatorSec_ = std::fmod(accumulatorSec_, fixedDtSec_);
    alpha_ = std::clamp(accumulatorSec_ / fixedDtSec_, 0.0, 1.0);
    return steps;
}

std::uint64_t EventTimeline::schedule(SchedCategory cat, double delaySec, int payloadA, double payloadB) {
    if (!std::isfinite(delaySec)) return 0;
    const std::uint64_t id = nextEventId_++;
    events_.push_back(ScheduledEvent{
        id, currentGeneration_, cat, nowSec_ + std::max(0.0, delaySec),
        payloadA, std::isfinite(payloadB) ? payloadB : 0.0
    });
    return id;
}

bool EventTimeline::cancelEvent(std::uint64_t eventId) {
    const auto oldSize = events_.size();
    std::erase_if(events_, [eventId](const ScheduledEvent& e) { return e.eventId == eventId; });
    return events_.size() != oldSize;
}

std::size_t EventTimeline::cancelCategory(SchedCategory cat) {
    return std::erase_if(events_, [cat](const ScheduledEvent& e) { return e.category == cat; });
}

std::uint32_t EventTimeline::invalidateAllOnPauseOrExit() {
    ++currentGeneration_;
    events_.clear();
    return currentGeneration_;
}

std::vector<ScheduledEvent> EventTimeline::advanceAndPop(double dtSec) {
    std::vector<ScheduledEvent> fired;
    if (!std::isfinite(dtSec) || dtSec < 0.0) return fired;
    nowSec_ += dtSec;

    std::vector<ScheduledEvent> remaining;
    remaining.reserve(events_.size());
    for (const auto& e : events_) {
        if (e.generation != currentGeneration_) continue;
        if (e.fireTimeSec <= nowSec_ + 1e-12) fired.push_back(e);
        else remaining.push_back(e);
    }
    events_ = std::move(remaining);
    std::sort(fired.begin(), fired.end(), [](const ScheduledEvent& a, const ScheduledEvent& b) {
        if (a.fireTimeSec != b.fireTimeSec) return a.fireTimeSec < b.fireTimeSec;
        return a.eventId < b.eventId;
    });
    return fired;
}

Xoshiro256SS::Xoshiro256SS(std::uint64_t seed) noexcept {
    std::uint64_t sm = seed ? seed : 0x517cc1b727220a95ULL;
    for (auto& v : s_) v = splitmix64(sm);
}

std::uint64_t Xoshiro256SS::nextU64() noexcept {
    const std::uint64_t result = std::rotl(s_[1] * 5ULL, 7) * 9ULL;
    const std::uint64_t t = s_[1] << 17;
    s_[2] ^= s_[0]; s_[3] ^= s_[1]; s_[1] ^= s_[2]; s_[0] ^= s_[3];
    s_[2] ^= t;
    s_[3] = std::rotl(s_[3], 45);
    return result;
}

double Xoshiro256SS::nextUnit() noexcept {
    return static_cast<double>(nextU64() >> 11) * (1.0 / 9007199254740992.0);
}

double Xoshiro256SS::nextRange(double lo, double hi) noexcept {
    return (lo >= hi) ? lo : (lo + nextUnit() * (hi - lo));
}

double Xoshiro256SS::nextGaussian(double mean, double stddev) noexcept {
    const double u1 = std::max(1e-12, nextUnit());
    const double u2 = nextUnit();
    return mean + std::sqrt(-2.0 * std::log(u1)) * std::cos(2.0 * std::numbers::pi * u2) * std::fabs(stddev);
}

void HardwareBudget::init(double targetFps, double heapLimitMbIn) noexcept {
    const double fps = std::clamp(std::isfinite(targetFps) ? targetFps : 60.0, 24.0, 240.0);
    targetFrameMs = 1000.0 / fps;
    ewmaFrameMs = targetFrameMs;
    peakFrameMs = 0.0;
    heapLimitMb = std::clamp(std::isfinite(heapLimitMbIn) ? heapLimitMbIn : 512.0, 128.0, 16384.0);
    ramTier = RamPressureTier::Optimal;
    recommendedMaxAudioVoices = 32;
    recommendedParticleCap = 256;
    shouldTrimCaches = false;
}

void HardwareBudget::update(double frameMs, double heapUsedMbIn) noexcept {
    const double fm = std::clamp(std::isfinite(frameMs) ? frameMs : targetFrameMs, 0.5, 250.0);
    const double hu = std::clamp(std::isfinite(heapUsedMbIn) ? heapUsedMbIn : 0.0, 0.0, heapLimitMb * 2.0);
    ewmaFrameMs = 0.90 * ewmaFrameMs + 0.10 * fm;
    peakFrameMs = std::max(peakFrameMs, fm);
    heapUsedMb = hu;

    const double ratio = hu / heapLimitMb;
    if (ratio >= 0.82 || ewmaFrameMs > targetFrameMs * 1.85) {
        ramTier = RamPressureTier::CriticalIpadOs;
        recommendedMaxAudioVoices = 12;
        recommendedParticleCap = 48;
        shouldTrimCaches = true;
    } else if (ratio >= 0.65 || ewmaFrameMs > targetFrameMs * 1.35) {
        ramTier = RamPressureTier::Elevated;
        recommendedMaxAudioVoices = 18;
        recommendedParticleCap = 112;
        shouldTrimCaches = true;
    } else if (ratio >= 0.45) {
        ramTier = RamPressureTier::Moderate;
        recommendedMaxAudioVoices = 24;
        recommendedParticleCap = 180;
        shouldTrimCaches = false;
    } else {
        ramTier = RamPressureTier::Optimal;
        recommendedMaxAudioVoices = 32;
        recommendedParticleCap = 256;
        shouldTrimCaches = false;
    }
}

} // namespace pra::engine::clock

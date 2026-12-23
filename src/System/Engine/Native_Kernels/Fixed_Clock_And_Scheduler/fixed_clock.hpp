/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler, xoshiro256** PRNG & Resource Budgeter (C++20 Header)
 */
#pragma once

#include <array>
#include <cstdint>
#include <vector>

namespace pra::engine::clock {

enum class SchedCategory : int {
    General = 0, Hoofstep = 1, JumpLanding = 2, ElevatorChime = 3, PortalWarmup = 4, AmbientCue = 5
};

enum class RamPressureTier : int { Optimal = 0, Moderate = 1, Elevated = 2, CriticalIpadOs = 3 };

struct ScheduledEvent {
    std::uint64_t eventId = 0;
    std::uint32_t generation = 0;
    SchedCategory category = SchedCategory::General;
    double fireTimeSec = 0.0;
    int payloadA = 0;
    double payloadB = 0.0;
};

class FixedClock {
public:
    explicit FixedClock(double fixedDtSec = 1.0 / 60.0) noexcept;
    void setPaused(bool paused) noexcept;
    int advance(double rawFrameDtSec) noexcept;

    [[nodiscard]] double simTimeSec() const noexcept { return simTimeSec_; }
    [[nodiscard]] double alpha() const noexcept { return alpha_; }
    [[nodiscard]] std::uint64_t tickCount() const noexcept { return tickCount_; }
    [[nodiscard]] bool paused() const noexcept { return paused_; }

private:
    double fixedDtSec_;
    double maxFrameDtSec_ = 0.10;
    int maxSubsteps_ = 6;
    double accumulatorSec_ = 0.0;
    double simTimeSec_ = 0.0;
    double alpha_ = 0.0;
    std::uint64_t tickCount_ = 0;
    bool paused_ = false;
};

class EventTimeline {
public:
    std::uint64_t schedule(SchedCategory cat, double delaySec, int payloadA, double payloadB);
    bool cancelEvent(std::uint64_t eventId);
    std::size_t cancelCategory(SchedCategory cat);
    std::uint32_t invalidateAllOnPauseOrExit();
    std::vector<ScheduledEvent> advanceAndPop(double dtSec);
    [[nodiscard]] std::size_t pendingCount() const noexcept { return events_.size(); }

private:
    double nowSec_ = 0.0;
    std::uint32_t currentGeneration_ = 1;
    std::uint64_t nextEventId_ = 1;
    std::vector<ScheduledEvent> events_;
};

class Xoshiro256SS {
public:
    explicit Xoshiro256SS(std::uint64_t seed = 0x517cc1b727220a95ULL) noexcept;
    std::uint64_t nextU64() noexcept;
    double nextUnit() noexcept;
    double nextRange(double lo, double hi) noexcept;
    double nextGaussian(double mean, double stddev) noexcept;

private:
    std::array<std::uint64_t, 4> s_{};
};

struct HardwareBudget {
    double targetFrameMs = 16.6667;
    double ewmaFrameMs = 16.6667;
    double peakFrameMs = 0.0;
    double heapUsedMb = 0.0;
    double heapLimitMb = 512.0;
    RamPressureTier ramTier = RamPressureTier::Optimal;
    int recommendedMaxAudioVoices = 32;
    int recommendedParticleCap = 256;
    bool shouldTrimCaches = false;

    void init(double targetFps, double heapLimitMbIn) noexcept;
    void update(double frameMs, double heapUsedMbIn) noexcept;
};

} // namespace pra::engine::clock

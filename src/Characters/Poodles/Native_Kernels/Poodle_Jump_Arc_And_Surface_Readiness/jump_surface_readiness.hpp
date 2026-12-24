// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <array>
#include <cstdint>

namespace pra::poodles::jump {

enum class JumpKind : std::uint8_t {
    Standing = 0,
    StandardForward = 1,
    Running = 2
};

struct SurfaceSpec {
    double impedanceRayl1e6{};
    double restitution{};
    double frictionMu{};
    double modalDamping{};
    bool indoor{false};
    bool granular{false};
    bool slick{false};
};

struct JumpLaunchSpec {
    double vx0Mps{};
    double vy0Mps{};
    double apexHeightM{};
    double flightTimeS{};
    double rangeM{};
};

struct LandingPhysics {
    double forelimbEnergyJ{};
    double hindlimbEnergyJ{};
    double hindlimbDelayS{};
    double hertzianPeakN{};
    double brakingShearN{};
    bool microSkidRisk{false};
    bool granularScatter{false};
};

class JumpSurfaceSolver {
public:
    static constexpr double kGravity = 9.80665;
    static constexpr double kForelimbShare = 0.62;
    static constexpr double kHindlimbShare = 0.38;
    static constexpr double kVRef = 8.60;

    [[nodiscard]] static SurfaceSpec getSurface(std::uint32_t id) noexcept;
    [[nodiscard]] static JumpLaunchSpec computeLaunch(JumpKind kind, bool isCrafted, double gaitPeriodMs) noexcept;
    [[nodiscard]] static LandingPhysics computeLanding(
        const JumpLaunchSpec& launch,
        std::uint32_t surfaceId,
        double massKg,
        double gaitPeriodMs,
        bool pauseOrExitGuard
    ) noexcept;
};

} // namespace pra::poodles::jump

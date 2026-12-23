/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadruped Animation Kinematics Engine (C++20 Header)
 */

#ifndef PRA_ANIMATION_KINEMATICS_ENGINE_HPP
#define PRA_ANIMATION_KINEMATICS_ENGINE_HPP

#include <cstdint>

namespace pra::visuals::kinematics {

constexpr double kStdAGallopMs = 400.0;
constexpr double kStdAAGallopMs = 300.0;
constexpr double kAnninneTailDeg = 45.0;
constexpr double kGravityFps2 = 32.174;

enum class PoodleProfile : std::uint8_t {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    BabylonianIsolated = 4
};

enum class GaitTier : std::uint8_t {
    Idle = 0,
    VerySlowNyhabinghi = 1,
    SlowNyhabinghi = 2,
    Walk = 3,
    Trot = 4,
    Gallop123 = 5
};

struct QuadrupedPose {
    double poodleYOffset{0.0};
    double headYOffset{0.0};
    double frontLeftPhase{0.0};
    double frontRightPhase{0.0};
    double hindLeftPhase{0.0};
    double hindRightPhase{0.0};
    double tailAngleDeg{38.0};
    std::uint8_t gallopBeat{0};
    bool craftedArchitecture{true};
};

struct JumpArcSample {
    double heightFt{0.0};
    double verticalVelFps{0.0};
    double pitchRad{0.0};
    double progress{0.0};
    bool forepawWindow{false};
    bool hindpawWindow{false};
    bool landed{false};
};

class AnimationKinematicsEngine {
public:
    static double gallopPeriodMs(PoodleProfile profile) noexcept;
    static QuadrupedPose evaluateGaitPose(
        PoodleProfile profile,
        GaitTier gait,
        double elapsedMs,
        double riderLeanRad
    ) noexcept;
    static JumpArcSample evaluateJumpArc(
        PoodleProfile profile,
        double initialVelFps,
        double forwardSpeedFps,
        double timeSinceLaunchSec
    ) noexcept;
};

} // namespace pra::visuals::kinematics

#endif // PRA_ANIMATION_KINEMATICS_ENGINE_HPP

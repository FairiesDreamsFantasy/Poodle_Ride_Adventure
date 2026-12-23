/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadruped Animation Kinematics Engine (C++20 Implementation)
 */

#include "animation_kinematics_engine.hpp"

#include <algorithm>
#include <cmath>

namespace pra::visuals::kinematics {

namespace {
constexpr double kPi = 3.14159265358979323846;
}

double AnimationKinematicsEngine::gallopPeriodMs(PoodleProfile profile) noexcept {
    switch (profile) {
        case PoodleProfile::Abigail:
            return kStdAAGallopMs;
        case PoodleProfile::Abigay:
        case PoodleProfile::AnninneAmelia:
        case PoodleProfile::Dymond:
            return kStdAGallopMs;
        case PoodleProfile::BabylonianIsolated:
            return 0.0;
    }
    return 0.0;
}

QuadrupedPose AnimationKinematicsEngine::evaluateGaitPose(
    PoodleProfile profile,
    GaitTier gait,
    double elapsedMs,
    double riderLeanRad
) noexcept {
    (void)riderLeanRad;
    QuadrupedPose pose{};

    if (profile == PoodleProfile::BabylonianIsolated) {
        const double jerky = (static_cast<int>(elapsedMs / 135.0) % 2 == 0) ? 0.12 : -0.09;
        pose.poodleYOffset = jerky;
        pose.headYOffset = jerky;
        pose.tailAngleDeg = 12.0;
        pose.craftedArchitecture = false;
        return pose;
    }

    pose.craftedArchitecture = true;
    pose.tailAngleDeg = (profile == PoodleProfile::AnninneAmelia) ? kAnninneTailDeg : 38.0;

    if (gait == GaitTier::Idle) {
        const double breathe = 0.025 * std::sin(elapsedMs * 0.0025);
        pose.poodleYOffset = breathe;
        pose.headYOffset = breathe;
        return pose;
    }

    double periodMs = 640.0;
    double bounceAmp = 0.09;
    switch (gait) {
        case GaitTier::VerySlowNyhabinghi: periodMs = 1120.0; bounceAmp = 0.05; break;
        case GaitTier::SlowNyhabinghi:     periodMs = 860.0;  bounceAmp = 0.07; break;
        case GaitTier::Walk:               periodMs = 640.0;  bounceAmp = 0.09; break;
        case GaitTier::Trot:               periodMs = 480.0;  bounceAmp = 0.14; break;
        case GaitTier::Gallop123:          periodMs = gallopPeriodMs(profile); bounceAmp = 0.24; break;
        case GaitTier::Idle:               break;
    }

    const double normPhase = std::fmod(std::max(0.0, elapsedMs), periodMs) / periodMs;
    const double rad = normPhase * 2.0 * kPi;

    if (gait == GaitTier::Gallop123) {
        pose.hindLeftPhase = std::sin(rad);
        pose.hindRightPhase = std::sin(rad - 0.65);
        pose.frontLeftPhase = std::sin(rad - 1.55);
        pose.frontRightPhase = std::sin(rad - 2.15);
        pose.poodleYOffset = bounceAmp * std::fabs(std::sin(rad));
        pose.gallopBeat = (normPhase < 0.30) ? 1u : (normPhase < 0.60 ? 2u : 3u);
    } else if (gait == GaitTier::VerySlowNyhabinghi || gait == GaitTier::SlowNyhabinghi) {
        const double pulse = 0.65 * std::sin(rad) + 0.35 * std::sin(2.0 * rad);
        pose.frontLeftPhase = std::sin(rad);
        pose.hindRightPhase = std::sin(rad + kPi * 0.5);
        pose.frontRightPhase = std::sin(rad + kPi);
        pose.hindLeftPhase = std::sin(rad + kPi * 1.5);
        pose.poodleYOffset = bounceAmp * std::fabs(pulse);
    } else {
        pose.frontLeftPhase = std::sin(rad);
        pose.hindRightPhase = std::sin(rad);
        pose.frontRightPhase = std::sin(rad + kPi);
        pose.hindLeftPhase = std::sin(rad + kPi);
        pose.poodleYOffset = bounceAmp * std::fabs(std::sin(rad));
    }

    pose.headYOffset = pose.poodleYOffset;
    return pose;
}

JumpArcSample AnimationKinematicsEngine::evaluateJumpArc(
    PoodleProfile profile,
    double initialVelFps,
    double forwardSpeedFps,
    double timeSinceLaunchSec
) noexcept {
    JumpArcSample sample{};
    if (profile == PoodleProfile::BabylonianIsolated || initialVelFps <= 0.0) {
        sample.landed = true;
        return sample;
    }

    const double t = std::max(0.0, timeSinceLaunchSec);
    const double flightSec = (2.0 * initialVelFps) / kGravityFps2;
    const double height = initialVelFps * t - 0.5 * kGravityFps2 * t * t;
    const double vel = initialVelFps - kGravityFps2 * t;

    if (height <= 0.0 && t > 0.0) {
        sample.progress = 1.0;
        sample.landed = true;
        const double postMs = (t - flightSec) * 1000.0;
        sample.forepawWindow = (postMs >= 0.0 && postMs <= 28.0);
        sample.hindpawWindow = (postMs >= 42.0 && postMs <= 82.0);
        return sample;
    }

    sample.heightFt = std::max(0.0, height);
    sample.verticalVelFps = vel;
    sample.progress = flightSec > 1e-6 ? (t / flightSec) : 0.0;
    const double horiz = std::max(1.0, forwardSpeedFps);
    sample.pitchRad = std::atan2(vel, horiz) * 0.35;
    sample.landed = false;
    return sample;
}

} // namespace pra::visuals::kinematics

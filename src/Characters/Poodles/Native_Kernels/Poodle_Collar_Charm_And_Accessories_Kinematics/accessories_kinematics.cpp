// SPDX-License-Identifier: GPL-3.0-or-later
#include "accessories_kinematics.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::poodles::accessories {

Quaternion Quaternion::normalized() const noexcept {
    const double n2 = w * w + x * x + y * y + z * z;
    if (n2 <= 1e-18) return Quaternion{1.0, 0.0, 0.0, 0.0};
    const double inv = 1.0 / std::sqrt(n2);
    return Quaternion{w * inv, x * inv, y * inv, z * inv};
}

CollarCharmSolver::CollarCharmSolver(CharmGeometry geom, double pivotLengthM, double charmMassKg) noexcept
    : geom_(geom),
      pivotLengthM_(std::clamp(pivotLengthM, 0.02, 0.25)),
      massKg_(std::clamp(charmMassKg, 0.005, 0.50)),
      dragCoeff_(geom == CharmGeometry::HorizontalDiamond ? 1.12 : 1.05) {}

double CollarCharmSolver::computeAlpha(
    double theta,
    double omega,
    double ax,
    double ay,
    double windMps
) const noexcept {
    const double gEff = std::max(1.0, kGravityMps2 + ay);
    const double grav = -(gEff / pivotLengthM_) * std::sin(theta);
    const double horiz = -(ax / pivotLengthM_) * std::cos(theta);
    const double relV = pivotLengthM_ * omega - windMps * std::cos(theta);
    const double aero = (0.5 * 1.225 * dragCoeff_ * crossAreaM2_ * relV * std::abs(relV))
                      / (massKg_ * pivotLengthM_);
    return grav + horiz - aero - 4.2 * omega;
}

CharmTelemetry CollarCharmSolver::stepRk4(
    double dtSec,
    double neckAccelXMps2,
    double neckAccelYMps2,
    double headwindMps,
    double riderGripForceN
) noexcept {
    const double dt = std::clamp(dtSec, 1e-6, 0.05);
    const double th = angleRad_;
    const double om = omegaRadS_;

    const double k1Th = om;
    const double k1Om = computeAlpha(th, om, neckAccelXMps2, neckAccelYMps2, headwindMps);
    const double k2Th = om + 0.5 * dt * k1Om;
    const double k2Om = computeAlpha(th + 0.5 * dt * k1Th, k2Th, neckAccelXMps2, neckAccelYMps2, headwindMps);
    const double k3Th = om + 0.5 * dt * k2Om;
    const double k3Om = computeAlpha(th + 0.5 * dt * k2Th, k3Th, neckAccelXMps2, neckAccelYMps2, headwindMps);
    const double k4Th = om + dt * k3Om;
    const double k4Om = computeAlpha(th + dt * k3Th, k4Th, neckAccelXMps2, neckAccelYMps2, headwindMps);

    angleRad_ = std::clamp(th + (dt / 6.0) * (k1Th + 2.0 * k2Th + 2.0 * k3Th + k4Th), -1.35, 1.35);
    omegaRadS_ = om + (dt / 6.0) * (k1Om + 2.0 * k2Om + 2.0 * k3Om + k4Om);
    rollTwistRad_ = (geom_ == CharmGeometry::HorizontalDiamond) ? (0.08 * std::sin(angleRad_)) : (0.25 * angleRad_);

    const double vSq = (pivotLengthM_ * omegaRadS_) * (pivotLengthM_ * omegaRadS_);
    const double ke = 0.5 * massKg_ * vSq;
    const double pe = massKg_ * kGravityMps2 * pivotLengthM_ * (1.0 - std::cos(angleRad_));
    const double tension = std::max(0.0, massKg_ * (kGravityMps2 * std::cos(angleRad_) + vSq / pivotLengthM_))
                         + std::max(0.0, riderGripForceN);

    const double cr = std::cos(rollTwistRad_ * 0.5), sr = std::sin(rollTwistRad_ * 0.5);
    const double cp = std::cos(angleRad_ * 0.5), sp = std::sin(angleRad_ * 0.5);
    const Quaternion q = Quaternion{cr * cp, sr * cp, cr * sp, -sr * sp}.normalized();

    return CharmTelemetry{
        .angleRad = angleRad_,
        .angularVelRadS = omegaRadS_,
        .claspTensionN = tension,
        .kineticEnergyJ = ke,
        .potentialEnergyJ = pe,
        .ribbonFlutterAmp = std::clamp(std::abs(headwindMps) * 0.045, 0.0, 0.35),
        .orientation = q,
        .claspSafe = tension <= kMaxClaspLoadN
    };
}

std::array<Vec2, 4> CollarCharmSolver::diamondVertices(double halfW, double halfH) const noexcept {
    const double hw = std::max(halfW, 0.5);
    const double hh = (halfH > 0.5) ? halfH : (hw / kDiamondAspect);
    const double c = std::cos(rollTwistRad_);
    const double s = std::sin(rollTwistRad_);
    return {{
        Vec2{hw * c, hw * s},
        Vec2{-hh * s, hh * c},
        Vec2{-hw * c, -hw * s},
        Vec2{hh * s, -hh * c}
    }};
}

double CollarCharmSolver::ribbonWave(double sNorm, double timeSec, double speedMps) noexcept {
    const double s = std::clamp(sNorm, 0.0, 1.0);
    const double k = 2.0 * std::numbers::pi * 1.4;
    const double omega = 4.0 + 3.5 * std::abs(speedMps);
    return (s * s) * (0.08 + 0.04 * std::abs(speedMps)) * std::sin(k * s - omega * timeSec);
}

} // namespace pra::poodles::accessories

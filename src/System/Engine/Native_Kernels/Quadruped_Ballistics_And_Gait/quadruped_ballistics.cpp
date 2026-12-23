/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (C++20)
 */
#include "quadruped_ballistics.hpp"

#include <algorithm>
#include <cmath>
#include <numbers>

namespace pra::engine::ballistics {

namespace {
double sanitize(double v) noexcept { return std::isfinite(v) ? v : 0.0; }

double gaitPeriod(PoodleLineage lineage, GaitMode mode) noexcept {
    switch (mode) {
        case GaitMode::Idle: return 1000.0;
        case GaitMode::VerySlowWalkNyhabinghi: return 1200.0;
        case GaitMode::SlowWalkNyhabinghi: return 900.0;
        case GaitMode::Walk: return 680.0;
        case GaitMode::Trot: return 520.0;
        case GaitMode::Canter: return 450.0;
        case GaitMode::Gallop: return gallopPeriodMs(lineage);
    }
    return 680.0;
}

double gaitSpeed(PoodleLineage lineage, GaitMode mode) noexcept {
    const double scale = (lineage == PoodleLineage::AbigailMarigold) ? 1.12 : 1.0;
    switch (mode) {
        case GaitMode::Idle: return 0.0;
        case GaitMode::VerySlowWalkNyhabinghi: return 2.4 * scale;
        case GaitMode::SlowWalkNyhabinghi: return 4.2 * scale;
        case GaitMode::Walk: return 7.5 * scale;
        case GaitMode::Trot: return 12.0 * scale;
        case GaitMode::Canter: return 17.5 * scale;
        case GaitMode::Gallop: return 24.0 * scale;
    }
    return 0.0;
}

double gaitBounce(GaitMode mode) noexcept {
    switch (mode) {
        case GaitMode::Idle: return 0.02;
        case GaitMode::VerySlowWalkNyhabinghi: return 0.06;
        case GaitMode::SlowWalkNyhabinghi: return 0.09;
        case GaitMode::Walk: return 0.14;
        case GaitMode::Trot: return 0.24;
        case GaitMode::Canter: return 0.34;
        case GaitMode::Gallop: return 0.46;
    }
    return 0.0;
}

int beatForPhase(GaitMode mode, double phase) noexcept {
    if (mode == GaitMode::Gallop || mode == GaitMode::Canter) {
        if (phase < 0.28) return 1;
        if (phase < 0.60) return 2;
        return 3;
    }
    return std::min(4, static_cast<int>(phase * 4.0) + 1);
}
} // namespace

bool isBabylonian(PoodleLineage lineage) noexcept {
    return lineage == PoodleLineage::BabylonianOlgaOlivia ||
           lineage == PoodleLineage::BabylonianPriscilla;
}

double gallopPeriodMs(PoodleLineage lineage) noexcept {
    if (isBabylonian(lineage)) return 0.0;
    return (lineage == PoodleLineage::AbigailMarigold) ? kStdAAGallopPeriodMs : kStdAGallopPeriodMs;
}

std::optional<GaitMetrics> evaluateGait(
    PoodleLineage lineage, GaitMode mode, double elapsedMs, double prevElapsedMs, double riderLeanRatio) noexcept {
    if (isBabylonian(lineage)) return std::nullopt;
    const double period = gaitPeriod(lineage, mode);
    if (period <= 1.0) return std::nullopt;

    const double tNow = std::max(0.0, sanitize(elapsedMs));
    const double tPrev = std::max(0.0, sanitize(prevElapsedMs));
    const double phase = std::fmod(tNow, period) / period;
    const double prevPhase = std::fmod(tPrev, period) / period;
    const double speed = gaitSpeed(lineage, mode);
    const double poodleY = gaitBounce(mode) * std::sin(2.0 * std::numbers::pi * phase);
    const double lean = std::clamp(sanitize(riderLeanRatio), 0.0, 1.0);

    const int beatNow = beatForPhase(mode, phase);
    const int beatPrev = beatForPhase(mode, prevPhase);
    const int stepUnit = std::clamp(static_cast<int>(std::floor(phase * 16.0)), 0, 15);

    return GaitMetrics{
        .cyclePeriodMs = period,
        .speedFtS = speed,
        .strideLengthFt = speed * (period / 1000.0),
        .poodleYOffsetFt = poodleY,
        .riderYOffsetFt = poodleY - 0.38 * lean,
        .headYOffsetFt = poodleY,
        .phase0To1 = phase,
        .beatIndex = beatNow,
        .stepUnit0To15 = stepUnit,
        .footfallTriggered = (mode != GaitMode::Idle) && (beatNow != beatPrev || phase < prevPhase)
    };
}

double computeApexFt(double vz0FtS) noexcept {
    const double v = sanitize(vz0FtS);
    return (v > 0.0) ? ((v * v) / (2.0 * kGravityFtS2)) : 0.0;
}

double computeFlightTimeSec(double vz0FtS) noexcept {
    const double v = sanitize(vz0FtS);
    return (v > 0.0) ? ((2.0 * v) / kGravityFtS2) : 0.0;
}

double computeRangeFt(double horizSpeedFtS, double vz0FtS) noexcept {
    const double vh = sanitize(horizSpeedFtS);
    return (vh > 0.0) ? (vh * computeFlightTimeSec(vz0FtS)) : 0.0;
}

QuadrupedBallisticBody::QuadrupedBallisticBody(PoodleLineage lineage, double massKg, double xFt, double yFt) noexcept
    : lineage_(lineage), massKg_(std::clamp(sanitize(massKg), 12.0, 180.0)), xFt_(sanitize(xFt)), yFt_(sanitize(yFt)) {}

bool QuadrupedBallisticBody::launch(JumpKind kind, double headingRad, double groundSpeedFtS, double verticalBoostFtS) noexcept {
    if (isBabylonian(lineage_) || kind == JumpKind::None) return false;
    const double h = sanitize(headingRad);
    double spd = std::clamp(sanitize(groundSpeedFtS), 0.0, 48.0);
    double baseVz = 15.2;
    double mult = 0.0;
    if (kind == JumpKind::Forward) { baseVz = 16.4; mult = 1.05; spd = std::max(spd, 6.0); }
    else if (kind == JumpKind::Running) { baseVz = 19.6; mult = 1.18; spd = std::max(spd, 14.0); }

    const double vz0 = std::clamp(baseVz + sanitize(verticalBoostFtS), 6.0, 38.0);
    const double vh = spd * mult;
    jumpKind_ = kind;
    airborne_ = true;
    zFt_ = 0.0;
    vxFtS_ = vh * std::cos(h);
    vyFtS_ = vh * std::sin(h);
    vzFtS_ = vz0;
    elapsedAirSec_ = 0.0;
    peakAltFt_ = computeApexFt(vz0);
    predictedFlightSec_ = computeFlightTimeSec(vz0);
    return true;
}

std::optional<LandingTelemetry> QuadrupedBallisticBody::step(double dtSec) noexcept {
    if (isBabylonian(lineage_) || !airborne_) return std::nullopt;
    const double dt = std::clamp(sanitize(dtSec), 0.0, 0.1);
    if (dt <= 0.0) return std::nullopt;

    const double drag = std::exp(-dragCoeff_ * dt);
    const double nextVx = vxFtS_ * drag;
    const double nextVy = vyFtS_ * drag;
    const double nextVz = vzFtS_ - kGravityFtS2 * dt;
    const double avgVx = 0.5 * (vxFtS_ + nextVx);
    const double avgVy = 0.5 * (vyFtS_ + nextVy);
    const double avgVz = 0.5 * (vzFtS_ + nextVz);
    const double nextZ = zFt_ + avgVz * dt;
    peakAltFt_ = std::max(peakAltFt_, nextZ);

    if (nextZ <= 0.0 && vzFtS_ <= 0.0) {
        const double frac = (zFt_ > 0.0 && (zFt_ - nextZ) > 1e-9)
                          ? std::clamp(zFt_ / (zFt_ - nextZ), 0.0, 1.0) : 1.0;
        const double subDt = dt * frac;
        xFt_ += avgVx * subDt;
        yFt_ += avgVy * subDt;
        zFt_ = 0.0;
        elapsedAirSec_ += subDt;
        const double impactVzFtS = std::fabs(vzFtS_ - kGravityFtS2 * subDt);
        const double impactVzMS = impactVzFtS * kFtToMeters;
        const double totalImpulse = massKg_ * impactVzMS;
        vzFtS_ = 0.0;
        airborne_ = false;
        jumpKind_ = JumpKind::None;
        return LandingTelemetry{
            .touchdownVzFtS = impactVzFtS,
            .forelimbImpulseNs = totalImpulse * kForelimbLoadFraction,
            .hindlimbImpulseNs = totalImpulse * kHindlimbLoadFraction,
            .landingKineticJ = 0.5 * massKg_ * impactVzMS * impactVzMS
        };
    }

    xFt_ += avgVx * dt;
    yFt_ += avgVy * dt;
    zFt_ = nextZ;
    vxFtS_ = nextVx;
    vyFtS_ = nextVy;
    vzFtS_ = nextVz;
    elapsedAirSec_ += dt;
    return std::nullopt;
}

void QuadrupedBallisticBody::cancelOnPauseOrExit() noexcept {
    airborne_ = false;
    jumpKind_ = JumpKind::None;
    zFt_ = vxFtS_ = vyFtS_ = vzFtS_ = 0.0;
}

} // namespace pra::engine::ballistics

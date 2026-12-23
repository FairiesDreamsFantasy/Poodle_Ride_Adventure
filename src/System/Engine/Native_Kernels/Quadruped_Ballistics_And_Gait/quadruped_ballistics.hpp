/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (C++20 Header)
 */
#pragma once

#include <cstdint>
#include <optional>

namespace pra::engine::ballistics {

inline constexpr double kGravityFtS2 = 32.1740485564;
inline constexpr double kFtToMeters = 0.3048;
inline constexpr double kForelimbLoadFraction = 0.62;
inline constexpr double kHindlimbLoadFraction = 0.38;
inline constexpr double kStdAGallopPeriodMs = 400.0;
inline constexpr double kStdAAGallopPeriodMs = 300.0;

enum class PoodleLineage : int {
    AbigayRoseKone = 0,
    AnninneAmelia = 1,
    DymondDaisy = 2,
    AbigailMarigold = 3,
    ClassicWhite = 4,
    BabylonianOlgaOlivia = 90,
    BabylonianPriscilla = 91
};

enum class GaitMode : int {
    Idle = 0,
    VerySlowWalkNyhabinghi = 1,
    SlowWalkNyhabinghi = 2,
    Walk = 3,
    Trot = 4,
    Canter = 5,
    Gallop = 6
};

enum class JumpKind : int {
    None = 0,
    Standing = 1,
    Forward = 2,
    Running = 3
};

struct GaitMetrics {
    double cyclePeriodMs = 0.0;
    double speedFtS = 0.0;
    double strideLengthFt = 0.0;
    double poodleYOffsetFt = 0.0;
    double riderYOffsetFt = 0.0;
    double headYOffsetFt = 0.0;
    double phase0To1 = 0.0;
    int beatIndex = 1;
    int stepUnit0To15 = 0;
    bool footfallTriggered = false;
};

struct LandingTelemetry {
    double touchdownVzFtS = 0.0;
    double forelimbImpulseNs = 0.0;
    double hindlimbImpulseNs = 0.0;
    double landingKineticJ = 0.0;
};

[[nodiscard]] bool isBabylonian(PoodleLineage lineage) noexcept;
[[nodiscard]] double gallopPeriodMs(PoodleLineage lineage) noexcept;
[[nodiscard]] std::optional<GaitMetrics> evaluateGait(
    PoodleLineage lineage, GaitMode mode, double elapsedMs, double prevElapsedMs, double riderLeanRatio) noexcept;

[[nodiscard]] double computeApexFt(double vz0FtS) noexcept;
[[nodiscard]] double computeFlightTimeSec(double vz0FtS) noexcept;
[[nodiscard]] double computeRangeFt(double horizSpeedFtS, double vz0FtS) noexcept;

class QuadrupedBallisticBody {
public:
    QuadrupedBallisticBody(PoodleLineage lineage, double massKg, double xFt, double yFt) noexcept;

    bool launch(JumpKind kind, double headingRad, double groundSpeedFtS, double verticalBoostFtS = 0.0) noexcept;
    std::optional<LandingTelemetry> step(double dtSec) noexcept;
    void cancelOnPauseOrExit() noexcept;

    [[nodiscard]] bool isAirborne() const noexcept { return airborne_; }
    [[nodiscard]] double xFt() const noexcept { return xFt_; }
    [[nodiscard]] double yFt() const noexcept { return yFt_; }
    [[nodiscard]] double zFt() const noexcept { return zFt_; }
    [[nodiscard]] double peakAltitudeFt() const noexcept { return peakAltFt_; }
    [[nodiscard]] double predictedFlightSec() const noexcept { return predictedFlightSec_; }

private:
    PoodleLineage lineage_;
    JumpKind jumpKind_ = JumpKind::None;
    bool airborne_ = false;
    double massKg_ = 55.0;
    double dragCoeff_ = 0.018;
    double xFt_ = 0.0;
    double yFt_ = 0.0;
    double zFt_ = 0.0;
    double vxFtS_ = 0.0;
    double vyFtS_ = 0.0;
    double vzFtS_ = 0.0;
    double elapsedAirSec_ = 0.0;
    double peakAltFt_ = 0.0;
    double predictedFlightSec_ = 0.0;
};

} // namespace pra::engine::ballistics

// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <array>
#include <cstdint>

namespace pra::poodles::accessories {

enum class CharmGeometry : std::uint8_t {
    RoundTag = 0,
    HorizontalDiamond = 1,
    HeartMedallion = 2,
    MarigoldCrest = 3
};

struct Vec2 {
    double x{};
    double y{};
};

struct Quaternion {
    double w{1.0}, x{}, y{}, z{};
    [[nodiscard]] Quaternion normalized() const noexcept;
};

struct CharmTelemetry {
    double angleRad{};
    double angularVelRadS{};
    double claspTensionN{};
    double kineticEnergyJ{};
    double potentialEnergyJ{};
    double ribbonFlutterAmp{};
    Quaternion orientation{};
    bool claspSafe{true};
};

class CollarCharmSolver {
public:
    static constexpr double kGravityMps2 = 9.80665;
    static constexpr double kDiamondAspect = 1.6250;
    static constexpr double kMaxClaspLoadN = 280.0;

    CollarCharmSolver(CharmGeometry geom, double pivotLengthM, double charmMassKg) noexcept;

    CharmTelemetry stepRk4(
        double dtSec,
        double neckAccelXMps2,
        double neckAccelYMps2,
        double headwindMps,
        double riderGripForceN
    ) noexcept;

    [[nodiscard]] std::array<Vec2, 4> diamondVertices(double halfW, double halfH) const noexcept;
    [[nodiscard]] static double ribbonWave(double sNorm, double timeSec, double speedMps) noexcept;

private:
    [[nodiscard]] double computeAlpha(
        double theta, double omega, double ax, double ay, double windMps
    ) const noexcept;

    CharmGeometry geom_;
    double pivotLengthM_;
    double massKg_;
    double dragCoeff_;
    double crossAreaM2_{0.00038};
    double angleRad_{0.0};
    double omegaRadS_{0.0};
    double rollTwistRad_{0.0};
};

} // namespace pra::poodles::accessories

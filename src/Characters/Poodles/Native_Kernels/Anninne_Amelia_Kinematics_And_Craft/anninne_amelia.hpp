// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <array>
#include <cstdint>

namespace pra::poodles::anninne {

struct CharmDiamondVertices {
    std::array<double, 4> x;
    std::array<double, 4> y;
};

struct AnninneFrameSnapshot {
    double poodleYOffset{};
    double riderLeanYOffset{};
    double headYOffset{};
    double tailAngleDeg{45.0};
    double wavyHairTipOffset{};
    double pawPadPressure{};
    double skinTanSpecular{};
    double noseMirrorRadiance{};
    std::uint32_t beat123{1u};
    CharmDiamondVertices diamondCharm{};
};

class AnninneCraftKernel {
public:
    static constexpr double kTailStanceDeg = 45.0;
    static constexpr double kPettingGain = 1.040;
    static constexpr double kGallopPeriodMs = 400.0;
    static constexpr double kEchoPrimaryMs = 120.0;
    static constexpr double kEchoSecondaryMs = 250.0;
    static constexpr std::uint32_t kPawPadHex = 0xB83A14u;
    static constexpr std::uint32_t kShinyTanSkinHex = 0xD2A072u;

    AnninneFrameSnapshot evaluate(
        double dtMs,
        double riderLeanYOffset,
        double windVelocity,
        double cosViewAngle,
        bool galloping
    );

    [[nodiscard]] bool headStabilityInvariantOk(double eps = 1e-9) const noexcept;
    [[nodiscard]] bool tailStanceInvariantOk(double eps = 1e-9) const noexcept;

private:
    double phaseNorm_{0.0};
    double poodleY_{0.0};
    double headY_{0.0};
    double tailDeg_{kTailStanceDeg};
};

} // namespace pra::poodles::anninne

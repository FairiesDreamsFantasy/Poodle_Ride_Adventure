// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>

namespace pra::poodles::abigail {

struct AbigailFrame {
    double poodleYOffset{};
    double headYOffset{};
    double slenderWidthRatio{};
    double coatShading{};
    double noseMirrorRadiance{};
    std::uint32_t beat123{1u};
};

class AbigailMarigoldKernel {
public:
    static constexpr double kPettingGain = 1.050;
    static constexpr double kGallopPeriodMs = 300.0;
    static constexpr double kEchoPrimaryMs = 150.0;
    static constexpr double kEchoSecondaryMs = 300.0;
    static constexpr double kSlenderHeadAspect = 0.72;
    static constexpr double kBarkPitchHz = 715.0;

    AbigailFrame step(
        double dtMs,
        double riderLeanY,
        double lightDotN,
        double cosViewAngle,
        bool galloping
    ) noexcept;

    [[nodiscard]] bool headStabilityInvariantOk(double eps = 1e-9) const noexcept;

private:
    double phaseNorm_{0.0};
    double poodleY_{0.0};
    double headY_{0.0};
};

} // namespace pra::poodles::abigail

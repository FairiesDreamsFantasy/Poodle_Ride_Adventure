// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstdint>

namespace pra::poodles::gait {

enum class GaitStandard : std::uint8_t {
    StandardA_400ms = 1,
    StandardAA_300ms = 2
};

enum class GaitRegime : std::uint8_t {
    Stand = 0,
    NyhabinghiVerySlow = 1,
    NyhabinghiSlow = 2,
    Gallop123 = 3
};

struct PawContact {
    bool inStance{false};
    double verticalForceN{};
    double propulsiveShearN{};
    double swingClearanceCm{};
};

struct QuadrupedFrame {
    double masterPhaseNorm{};
    std::uint32_t stepUnit16{};
    std::uint32_t beat123{1u};
    double poodleYOffset{};
    double headYOffset{};
    double zmpMarginCm{};
    double stridePowerWatts{};
    PawContact lf, rf, lh, rh;
};

class QuadrupedGaitSolver {
public:
    static constexpr std::uint32_t kStepDivisions = 16u;
    static constexpr double kGallopStdAMs = 400.0;
    static constexpr double kGallopStdAAMs = 300.0;
    static constexpr double kNyhabinghiSlowMs = 820.0;
    static constexpr double kNyhabinghiVerySlowMs = 1180.0;

    explicit QuadrupedGaitSolver(GaitStandard stdMode, double massKg = 14.5) noexcept;

    [[nodiscard]] QuadrupedFrame advance(GaitRegime regime, double dtMs, double forwardSpeedMps) noexcept;
    [[nodiscard]] static double nyhabinghiGroove(double phaseNorm, bool verySlow) noexcept;

private:
    GaitStandard stdMode_;
    double massKg_;
    double phaseNorm_{0.0};
};

} // namespace pra::poodles::gait

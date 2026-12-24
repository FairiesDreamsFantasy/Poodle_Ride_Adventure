// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "tarcist_sky_and_cellar_ramp_geometry.h"

namespace poodleride::building_blocks::tarcistrampgeometry {

struct EvaluationResult {
    double slope_deg{0.0};
    double grade_ratio{0.0};
    bool within_19_5ft_lane{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_RMP_SKY_WIDTH_FT;
    static constexpr double kConstTwo = PRA_BB_RMP_SKY_DEPTH_FT;
    static constexpr double kConstThree = PRA_BB_RMP_CELLAR_DEPTH_FT;

    static EvaluationResult evaluate(double pos_x_ft, double rise_ft, double run_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::tarcistrampgeometry

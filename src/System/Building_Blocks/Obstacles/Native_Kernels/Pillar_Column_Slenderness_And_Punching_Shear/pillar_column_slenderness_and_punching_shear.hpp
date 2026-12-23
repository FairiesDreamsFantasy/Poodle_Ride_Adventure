// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "pillar_column_slenderness_and_punching_shear.h"

namespace poodleride::building_blocks::pillarcolumnkernel {

struct EvaluationResult {
    double euler_crit_kn{0.0};
    double slenderness_ratio{0.0};
    bool column_safe{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_OBS_PI_SQ;
    static constexpr double kConstTwo = PRA_BB_OBS_PUNCH_LIMIT_MPA;
    static constexpr double kConstThree = PRA_BB_OBS_MIN_CLEAR_FT;

    static EvaluationResult evaluate(double col_height_ft, double col_radius_ft, double axial_load_kn) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::pillarcolumnkernel

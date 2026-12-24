// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "course_rock_wheat_hedge_spatial_lattice.h"

namespace poodleride::building_blocks::obstaclelatticekernel {

struct EvaluationResult {
    double dist_to_obs_ft{0.0};
    double beep_interval_ms{0.0};
    bool in_alert_zone{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_OBS_HEDGE_STEP1_FT;
    static constexpr double kConstTwo = PRA_BB_OBS_CAVE_STEP_FT;
    static constexpr double kConstThree = PRA_BB_OBS_BEEP_NEAR_FT;

    static EvaluationResult evaluate(double current_dist_ft, double next_obs_dist_ft, double course_len_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::obstaclelatticekernel

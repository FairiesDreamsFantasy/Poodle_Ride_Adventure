// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "obstacle_ballistic_clearance_and_spawn_audit.h"

namespace poodleride::building_blocks::obstacleclearkernel {

struct EvaluationResult {
    double dist_delta_ft{0.0};
    double clearance_margin_ft{0.0};
    bool path_collision_free{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_OBS_SPAWN_DEFAULT;
    static constexpr double kConstTwo = PRA_BB_OBS_FORGIVING_RANGE_FT;
    static constexpr double kConstThree = PRA_BB_OBS_TEAROOM_Y_FT;

    static EvaluationResult evaluate(double player_dist_ft, double obstacle_dist_ft, double is_jumping_01) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::obstacleclearkernel

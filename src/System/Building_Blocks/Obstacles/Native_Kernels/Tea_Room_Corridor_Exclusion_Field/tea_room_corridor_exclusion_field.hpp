// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "tea_room_corridor_exclusion_field.h"

namespace poodleride::building_blocks::tearoomexclusionkernel {

struct EvaluationResult {
    double corridor_margin_ft{0.0};
    double door_margin_ft{0.0};
    bool tearoom_passable{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_OBS_CORRIDOR_Y;
    static constexpr double kConstTwo = PRA_BB_OBS_MIN_TABLE_GAP;
    static constexpr double kConstThree = PRA_BB_OBS_DOOR_MIN_W;

    static EvaluationResult evaluate(double table_y_ft, double table_radius_ft, double door_width_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::tearoomexclusionkernel

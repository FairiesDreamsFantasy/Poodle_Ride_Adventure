// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "door_leaf_hinge_torque_and_clearance.h"

namespace poodleride::building_blocks::doorhingekernel {

struct EvaluationResult {
    double hinge_torque_nm{0.0};
    double clear_opening_ft{0.0};
    bool swing_clearance_ok{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_DOR_TEAROOM_MIN_FT;
    static constexpr double kConstTwo = PRA_BB_DOR_TEAROOM_MAX_FT;
    static constexpr double kConstThree = PRA_BB_DOR_SPRING_K;

    static EvaluationResult evaluate(double leaf_width_ft, double open_angle_deg, double closer_damping) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::doorhingekernel

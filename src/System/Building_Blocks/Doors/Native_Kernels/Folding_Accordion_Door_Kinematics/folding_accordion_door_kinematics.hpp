// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "folding_accordion_door_kinematics.h"

namespace poodleride::building_blocks::foldingdoorkernel {

struct EvaluationResult {
    double stack_thickness_ft{0.0};
    double clear_walk_ft{0.0};
    bool accordion_clear_ok{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_DOR_PANEL_COUNT;
    static constexpr double kConstTwo = PRA_BB_DOR_PANEL_THICK;
    static constexpr double kConstThree = PRA_BB_DOR_MAX_STACK_FT;

    static EvaluationResult evaluate(double total_span_ft, double fold_fraction_01, double panel_count) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::foldingdoorkernel

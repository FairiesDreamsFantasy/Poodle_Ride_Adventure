// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "brick_course_bond_statics.h"

namespace poodleride::building_blocks::brickcoursebond {

struct EvaluationResult {
    double brick_count_est{0.0};
    double bond_interlock_idx{0.0};
    bool course_aligned{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_BRK_LEN_FT;
    static constexpr double kConstTwo = PRA_BB_BRK_H_FT;
    static constexpr double kConstThree = PRA_BB_BRK_LAP_RATIO;

    static EvaluationResult evaluate(double wall_span_ft, double wall_height_ft, double mortar_thickness_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::brickcoursebond

// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "riser_tread_ergonomics_calculator.h"

namespace poodleride::building_blocks::stairwayergonomics {

struct EvaluationResult {
    double blondel_sum_in{0.0};
    double pitch_deg{0.0};
    bool ergonomic_compliant{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_STR_BLONDEL_MIN_IN;
    static constexpr double kConstTwo = PRA_BB_STR_BLONDEL_MAX_IN;
    static constexpr double kConstThree = PRA_BB_STR_MAX_PITCH_DEG;

    static EvaluationResult evaluate(double riser_in, double tread_in, double stair_width_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::stairwayergonomics

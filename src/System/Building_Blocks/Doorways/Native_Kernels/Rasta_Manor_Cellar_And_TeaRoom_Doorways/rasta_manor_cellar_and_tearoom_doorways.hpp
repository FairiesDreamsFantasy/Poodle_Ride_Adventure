// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "rasta_manor_cellar_and_tearoom_doorways.h"

namespace poodleride::building_blocks::manordoorways {

struct EvaluationResult {
    double cellar_portal_dist_ft{0.0};
    double passage_clearance_ft{0.0};
    bool portal_passable{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_DWY_CELLAR_Y_FT;
    static constexpr double kConstTwo = PRA_BB_DWY_CELLAR_W_FT;
    static constexpr double kConstThree = PRA_BB_DWY_TEAROOM_MIN_FT;

    static EvaluationResult evaluate(double player_x_ft, double player_y_ft, double threshold_w_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::manordoorways

// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "french_double_door_symmetry_sync.h"

namespace poodleride::building_blocks::frenchdoorkernel {

struct EvaluationResult {
    double sync_error_deg{0.0};
    double effective_aperture_ft{0.0};
    bool leaves_synchronized{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_DOR_GLASS_PANE_W;
    static constexpr double kConstTwo = PRA_BB_DOR_SYNC_TOL_DEG;
    static constexpr double kConstThree = PRA_BB_DOR_WIND_LOAD_KPA;

    static EvaluationResult evaluate(double left_angle_deg, double right_angle_deg, double bay_width_ft) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::frenchdoorkernel

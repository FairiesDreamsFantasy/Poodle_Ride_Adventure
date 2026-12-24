// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "ceiling_acoustic_baffle_and_luminance_grid.h"

namespace poodleride::building_blocks::ceilingbafflekernel {

struct EvaluationResult {
    double effective_sabins{0.0};
    double medallion_pulse_01{0.0};
    bool acoustic_damped_ok{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_CLG_PANELS_X;
    static constexpr double kConstTwo = PRA_BB_CLG_PANELS_Y;
    static constexpr double kConstThree = PRA_BB_CLG_BAFFLE_NRC;

    static EvaluationResult evaluate(double room_area_ft2, double baffle_coverage_01, double time_sec) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::ceilingbafflekernel

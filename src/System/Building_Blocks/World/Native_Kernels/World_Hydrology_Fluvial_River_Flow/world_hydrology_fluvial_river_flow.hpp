// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "world_hydrology_fluvial_river_flow.h"

namespace poodleride::building_blocks::worldhydrologykernel {

struct EvaluationResult {
    double velocity_mps{0.0};
    double discharge_m3s{0.0};
    bool subcritical_froude_ok{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WLD_MANNING_N;
    static constexpr double kConstTwo = PRA_BB_WLD_GRAVITY;
    static constexpr double kConstThree = PRA_BB_WLD_BRIDGE_CLEAR_FT;

    static EvaluationResult evaluate(double hyd_radius_m, double channel_slope, double channel_area_m2) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::worldhydrologykernel

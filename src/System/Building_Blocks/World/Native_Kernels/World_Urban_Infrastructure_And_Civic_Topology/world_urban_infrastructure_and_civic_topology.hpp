// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "world_urban_infrastructure_and_civic_topology.h"

namespace poodleride::building_blocks::worldurbankernel {

struct EvaluationResult {
    double block_perimeter_ft{0.0};
    double ped_density_per_ft2{0.0};
    bool civic_walkable{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WLD_SIDEWALK_MIN_FT;
    static constexpr double kConstTwo = PRA_BB_WLD_CROSSWALK_FT;
    static constexpr double kConstThree = PRA_BB_WLD_MANOR_BLOCK_FT;

    static EvaluationResult evaluate(double block_width_ft, double sidewalk_w_ft, double pedestrian_count) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::worldurbankernel

// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "world_geomorphology_cave_and_mountain.h"

namespace poodleride::building_blocks::worldgeomorphkernel {

struct EvaluationResult {
    double slope_stability_sf{0.0};
    double cave_rt60_s{0.0};
    bool slope_stable{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WLD_TALUS_DEG;
    static constexpr double kConstTwo = PRA_BB_WLD_STEFAN_BOLTZ;
    static constexpr double kConstThree = PRA_BB_WLD_CAVE_ALPHA;

    static EvaluationResult evaluate(double slope_deg, double cavern_vol_m3, double cavern_surf_m2) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::worldgeomorphkernel

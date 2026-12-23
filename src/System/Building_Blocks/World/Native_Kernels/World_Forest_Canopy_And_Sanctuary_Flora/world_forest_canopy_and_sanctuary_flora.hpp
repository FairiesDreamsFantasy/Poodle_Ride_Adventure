// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "world_forest_canopy_and_sanctuary_flora.h"

namespace poodleride::building_blocks::worldcanopykernel {

struct EvaluationResult {
    double canopy_transmitted_par{0.0};
    double evap_index_01{0.0};
    bool flora_thriving{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_WLD_LEAF_K;
    static constexpr double kConstTwo = PRA_BB_WLD_SANCTUARY_GLOW;
    static constexpr double kConstThree = PRA_BB_WLD_ALBEDO_GRASS;

    static EvaluationResult evaluate(double leaf_area_idx, double incident_par, double soil_moisture_01) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::worldcanopykernel

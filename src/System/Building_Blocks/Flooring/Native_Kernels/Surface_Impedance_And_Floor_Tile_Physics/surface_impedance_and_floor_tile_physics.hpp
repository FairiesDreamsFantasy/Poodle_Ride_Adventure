// SPDX-License-Identifier: GPL-3.0-or-later
#pragma once

#include <cstddef>
#include "surface_impedance_and_floor_tile_physics.h"

namespace poodleride::building_blocks::flooringimpedance {

struct EvaluationResult {
    double transmission_t{0.0};
    double slip_margin{0.0};
    bool footing_stable{false};
};

class Kernel final {
public:
    static constexpr double kConstOne = PRA_BB_FLR_PAW_Z;
    static constexpr double kConstTwo = PRA_BB_FLR_CERAMIC_MU;
    static constexpr double kConstThree = PRA_BB_FLR_CARPET_ALPHA;

    static EvaluationResult evaluate(double density_kg_m3, double wavespeed_mps, double surface_mu) noexcept;
    static bool verifyAll() noexcept;
};

} // namespace poodleride::building_blocks::flooringimpedance

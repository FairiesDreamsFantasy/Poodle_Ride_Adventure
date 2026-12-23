// SPDX-License-Identifier: GPL-3.0-or-later
#include "world_forest_canopy_and_sanctuary_flora.hpp"

namespace poodleride::building_blocks::worldcanopykernel {

EvaluationResult Kernel::evaluate(double leaf_area_idx, double incident_par, double soil_moisture_01) noexcept {
    const PraBbWldCanState raw = ::pra_bb_wld_can_eval(leaf_area_idx, incident_par, soil_moisture_01);
    return EvaluationResult{
        raw.canopy_transmitted_par,
        raw.evap_index_01,
        raw.flora_thriving,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wld_can_verify_invariants();
}

} // namespace poodleride::building_blocks::worldcanopykernel

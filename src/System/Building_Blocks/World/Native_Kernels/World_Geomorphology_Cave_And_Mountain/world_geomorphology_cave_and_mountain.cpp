// SPDX-License-Identifier: GPL-3.0-or-later
#include "world_geomorphology_cave_and_mountain.hpp"

namespace poodleride::building_blocks::worldgeomorphkernel {

EvaluationResult Kernel::evaluate(double slope_deg, double cavern_vol_m3, double cavern_surf_m2) noexcept {
    const PraBbWldGeoState raw = ::pra_bb_wld_geo_eval(slope_deg, cavern_vol_m3, cavern_surf_m2);
    return EvaluationResult{
        raw.slope_stability_sf,
        raw.cave_rt60_s,
        raw.slope_stable,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wld_geo_verify_invariants();
}

} // namespace poodleride::building_blocks::worldgeomorphkernel

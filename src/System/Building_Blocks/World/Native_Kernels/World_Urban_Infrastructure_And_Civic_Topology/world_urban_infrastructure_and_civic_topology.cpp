// SPDX-License-Identifier: GPL-3.0-or-later
#include "world_urban_infrastructure_and_civic_topology.hpp"

namespace poodleride::building_blocks::worldurbankernel {

EvaluationResult Kernel::evaluate(double block_width_ft, double sidewalk_w_ft, double pedestrian_count) noexcept {
    const PraBbWldUrbState raw = ::pra_bb_wld_urb_eval(block_width_ft, sidewalk_w_ft, pedestrian_count);
    return EvaluationResult{
        raw.block_perimeter_ft,
        raw.ped_density_per_ft2,
        raw.civic_walkable,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wld_urb_verify_invariants();
}

} // namespace poodleride::building_blocks::worldurbankernel

// SPDX-License-Identifier: GPL-3.0-or-later
#include "world_hydrology_fluvial_river_flow.hpp"

namespace poodleride::building_blocks::worldhydrologykernel {

EvaluationResult Kernel::evaluate(double hyd_radius_m, double channel_slope, double channel_area_m2) noexcept {
    const PraBbWldHydState raw = ::pra_bb_wld_hyd_eval(hyd_radius_m, channel_slope, channel_area_m2);
    return EvaluationResult{
        raw.velocity_mps,
        raw.discharge_m3s,
        raw.subcritical_froude_ok,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wld_hyd_verify_invariants();
}

} // namespace poodleride::building_blocks::worldhydrologykernel

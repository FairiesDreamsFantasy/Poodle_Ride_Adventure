// SPDX-License-Identifier: GPL-3.0-or-later
#include "surface_impedance_and_floor_tile_physics.hpp"

namespace poodleride::building_blocks::flooringimpedance {

EvaluationResult Kernel::evaluate(double density_kg_m3, double wavespeed_mps, double surface_mu) noexcept {
    const PraBbFlrState raw = ::pra_bb_flr_eval(density_kg_m3, wavespeed_mps, surface_mu);
    return EvaluationResult{
        raw.transmission_t,
        raw.slip_margin,
        raw.footing_stable,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_flr_verify_invariants();
}

} // namespace poodleride::building_blocks::flooringimpedance

// SPDX-License-Identifier: GPL-3.0-or-later
#include "masonry_and_acoustic_panel_attenuation.hpp"

namespace poodleride::building_blocks::wallacousticattenuation {

EvaluationResult Kernel::evaluate(double surface_mass_kg_m2, double freq_hz, double foam_depth_ft) noexcept {
    const PraBbWalState raw = ::pra_bb_wal_eval(surface_mass_kg_m2, freq_hz, foam_depth_ft);
    return EvaluationResult{
        raw.stl_db,
        raw.echo_reduction_db,
        raw.barrier_effective,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_wal_verify_invariants();
}

} // namespace poodleride::building_blocks::wallacousticattenuation

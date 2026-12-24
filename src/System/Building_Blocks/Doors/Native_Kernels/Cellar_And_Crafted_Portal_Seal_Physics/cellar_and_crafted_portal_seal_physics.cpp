// SPDX-License-Identifier: GPL-3.0-or-later
#include "cellar_and_crafted_portal_seal_physics.hpp"

namespace poodleride::building_blocks::cellardoorkernel {

EvaluationResult Kernel::evaluate(double gasket_comp_01, double pressure_diff_pa, double latch_engage_01) noexcept {
    const PraBbDorCelState raw = ::pra_bb_dor_cel_eval(gasket_comp_01, pressure_diff_pa, latch_engage_01);
    return EvaluationResult{
        raw.air_leak_cfm,
        raw.acoustic_seal_db,
        raw.cellar_portal_sealed,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_dor_cel_verify_invariants();
}

} // namespace poodleride::building_blocks::cellardoorkernel

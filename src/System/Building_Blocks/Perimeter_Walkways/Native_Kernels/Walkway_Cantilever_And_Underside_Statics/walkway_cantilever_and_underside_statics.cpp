// SPDX-License-Identifier: GPL-3.0-or-later
#include "walkway_cantilever_and_underside_statics.hpp"

namespace poodleride::building_blocks::perimeterwalkwaystatics {

EvaluationResult Kernel::evaluate(double cantilever_ft, double slab_thick_ft, double rider_load_kg) noexcept {
    const PraBbPwkState raw = ::pra_bb_pwk_eval(cantilever_ft, slab_thick_ft, rider_load_kg);
    return EvaluationResult{
        raw.root_moment_knm,
        raw.tip_deflection_mm,
        raw.walkway_safe,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_pwk_verify_invariants();
}

} // namespace poodleride::building_blocks::perimeterwalkwaystatics

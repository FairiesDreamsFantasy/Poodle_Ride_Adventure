// SPDX-License-Identifier: GPL-3.0-or-later
#include "ceiling_joist_dead_load_statics.hpp"

namespace poodleride::building_blocks::ceilingjoistkernel {

EvaluationResult Kernel::evaluate(double joist_span_ft, double dead_load_kpa, double chandelier_kg) noexcept {
    const PraBbClgJstState raw = ::pra_bb_clg_jst_eval(joist_span_ft, dead_load_kpa, chandelier_kg);
    return EvaluationResult{
        raw.midspan_moment_knm,
        raw.anchor_safety_ratio,
        raw.joist_structurally_ok,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_clg_jst_verify_invariants();
}

} // namespace poodleride::building_blocks::ceilingjoistkernel

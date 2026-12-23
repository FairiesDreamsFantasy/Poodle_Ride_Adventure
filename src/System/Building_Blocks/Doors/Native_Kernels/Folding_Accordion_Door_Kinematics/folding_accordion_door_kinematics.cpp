// SPDX-License-Identifier: GPL-3.0-or-later
#include "folding_accordion_door_kinematics.hpp"

namespace poodleride::building_blocks::foldingdoorkernel {

EvaluationResult Kernel::evaluate(double total_span_ft, double fold_fraction_01, double panel_count) noexcept {
    const PraBbDorFldState raw = ::pra_bb_dor_fld_eval(total_span_ft, fold_fraction_01, panel_count);
    return EvaluationResult{
        raw.stack_thickness_ft,
        raw.clear_walk_ft,
        raw.accordion_clear_ok,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_dor_fld_verify_invariants();
}

} // namespace poodleride::building_blocks::foldingdoorkernel

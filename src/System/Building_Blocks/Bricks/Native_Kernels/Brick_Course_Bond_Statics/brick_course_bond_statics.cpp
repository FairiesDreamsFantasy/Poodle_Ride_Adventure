// SPDX-License-Identifier: GPL-3.0-or-later
#include "brick_course_bond_statics.hpp"

namespace poodleride::building_blocks::brickcoursebond {

EvaluationResult Kernel::evaluate(double wall_span_ft, double wall_height_ft, double mortar_thickness_ft) noexcept {
    const PraBbBrkState raw = ::pra_bb_brk_eval(wall_span_ft, wall_height_ft, mortar_thickness_ft);
    return EvaluationResult{
        raw.brick_count_est,
        raw.bond_interlock_idx,
        raw.course_aligned,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_brk_verify_invariants();
}

} // namespace poodleride::building_blocks::brickcoursebond

// SPDX-License-Identifier: GPL-3.0-or-later
#include "pillar_column_slenderness_and_punching_shear.hpp"

namespace poodleride::building_blocks::pillarcolumnkernel {

EvaluationResult Kernel::evaluate(double col_height_ft, double col_radius_ft, double axial_load_kn) noexcept {
    const PraBbObsPilState raw = ::pra_bb_obs_pil_eval(col_height_ft, col_radius_ft, axial_load_kn);
    return EvaluationResult{
        raw.euler_crit_kn,
        raw.slenderness_ratio,
        raw.column_safe,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_obs_pil_verify_invariants();
}

} // namespace poodleride::building_blocks::pillarcolumnkernel

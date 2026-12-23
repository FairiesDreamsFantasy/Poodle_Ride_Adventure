// SPDX-License-Identifier: GPL-3.0-or-later
#include "french_double_door_symmetry_sync.hpp"

namespace poodleride::building_blocks::frenchdoorkernel {

EvaluationResult Kernel::evaluate(double left_angle_deg, double right_angle_deg, double bay_width_ft) noexcept {
    const PraBbDorFrnState raw = ::pra_bb_dor_frn_eval(left_angle_deg, right_angle_deg, bay_width_ft);
    return EvaluationResult{
        raw.sync_error_deg,
        raw.effective_aperture_ft,
        raw.leaves_synchronized,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_dor_frn_verify_invariants();
}

} // namespace poodleride::building_blocks::frenchdoorkernel

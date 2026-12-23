// SPDX-License-Identifier: GPL-3.0-or-later
#include "door_leaf_hinge_torque_and_clearance.hpp"

namespace poodleride::building_blocks::doorhingekernel {

EvaluationResult Kernel::evaluate(double leaf_width_ft, double open_angle_deg, double closer_damping) noexcept {
    const PraBbDorHngState raw = ::pra_bb_dor_hng_eval(leaf_width_ft, open_angle_deg, closer_damping);
    return EvaluationResult{
        raw.hinge_torque_nm,
        raw.clear_opening_ft,
        raw.swing_clearance_ok,
    };
}

bool Kernel::verifyAll() noexcept {
    return ::pra_bb_dor_hng_verify_invariants();
}

} // namespace poodleride::building_blocks::doorhingekernel

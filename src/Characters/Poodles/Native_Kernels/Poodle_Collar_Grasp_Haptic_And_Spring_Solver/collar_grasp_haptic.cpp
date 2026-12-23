/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "collar_grasp_haptic.hpp"

namespace pra::poodles::haptics {

CollarGraspSolver::CollarGraspSolver(bool leather_strap) noexcept
    : strap_(pra_pdl_grasp_default_strap(leather_strap)) {}

PraPdlGraspSolution CollarGraspSolver::Evaluate(
    double hand_displacement_m,
    double hand_velocity_mps,
    double poodle_y_m,
    double rider_lean_y_m,
    bool is_crafted_poodle,
    bool grasping
) const noexcept {
    return pra_pdl_grasp_solve(
        &strap_,
        hand_displacement_m,
        hand_velocity_mps,
        poodle_y_m,
        rider_lean_y_m,
        is_crafted_poodle,
        grasping
    );
}

} // namespace pra::poodles::haptics

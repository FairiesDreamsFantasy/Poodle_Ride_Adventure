/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file procedural_anim_ik.cpp
 * @brief C++20 wrapper for 2-bone limb IK and crafted quadruped animation rig.
 */

#include "procedural_anim_ik.hpp"

namespace pra::engine::anim {

PraTwoBoneIkResult QuadrupedIkRig::solve_limb(double root_x, double root_y,
                                              double target_x, double target_y,
                                              double len_upper, double len_lower,
                                              int bend_dir) noexcept {
    PraTwoBoneIkResult out{};
    pra_ik_solve_two_bone(root_x, root_y, target_x, target_y, len_upper, len_lower, bend_dir, &out);
    return out;
}

std::optional<PraQuadrupedPose> QuadrupedIkRig::evaluate_crafted_pose(std::uint32_t poodle_id,
                                                                      std::uint32_t gait_mode,
                                                                      double elapsed_ms,
                                                                      double rider_lean_y_offset) noexcept {
    PraQuadrupedPose pose{};
    if (pra_ik_compute_crafted_pose(poodle_id, gait_mode, elapsed_ms, rider_lean_y_offset, &pose) == PRA_IK_ERR_OK) {
        return pose;
    }
    return std::nullopt;
}

double QuadrupedIkRig::tail_angle_deg(std::uint32_t poodle_id, double phase_01, double excitement_01) noexcept {
    return pra_ik_tail_angle_deg(poodle_id, phase_01, excitement_01);
}

} // namespace pra::engine::anim

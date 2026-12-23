/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file procedural_anim_ik.hpp
 * @brief C++20 2-bone IK solver and crafted quadruped procedural animator.
 */

#ifndef PRA_ENGINE_PROCEDURAL_ANIM_IK_HPP
#define PRA_ENGINE_PROCEDURAL_ANIM_IK_HPP

#include <cstdint>
#include <optional>
#include "procedural_anim_ik.h"

namespace pra::engine::anim {

class QuadrupedIkRig {
public:
    static PraTwoBoneIkResult solve_limb(double root_x, double root_y,
                                         double target_x, double target_y,
                                         double len_upper, double len_lower,
                                         int bend_dir = 1) noexcept;

    static std::optional<PraQuadrupedPose> evaluate_crafted_pose(std::uint32_t poodle_id,
                                                                 std::uint32_t gait_mode,
                                                                 double elapsed_ms,
                                                                 double rider_lean_y_offset) noexcept;

    static double tail_angle_deg(std::uint32_t poodle_id, double phase_01, double excitement_01) noexcept;
};

} // namespace pra::engine::anim

#endif /* PRA_ENGINE_PROCEDURAL_ANIM_IK_HPP */

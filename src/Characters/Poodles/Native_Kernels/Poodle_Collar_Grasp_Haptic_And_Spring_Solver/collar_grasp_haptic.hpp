/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_COLLAR_GRASP_HAPTIC_HPP
#define PRA_PDL_COLLAR_GRASP_HAPTIC_HPP

#include "collar_grasp_haptic.h"

namespace pra::poodles::haptics {

class CollarGraspSolver final {
public:
    explicit CollarGraspSolver(bool leather_strap = true) noexcept;
    [[nodiscard]] PraPdlGraspSolution Evaluate(
        double hand_displacement_m,
        double hand_velocity_mps,
        double poodle_y_m,
        double rider_lean_y_m,
        bool is_crafted_poodle,
        bool grasping
    ) const noexcept;

private:
    PraPdlCollarStrapSpec strap_{};
};

} // namespace pra::poodles::haptics

#endif /* PRA_PDL_COLLAR_GRASP_HAPTIC_HPP */

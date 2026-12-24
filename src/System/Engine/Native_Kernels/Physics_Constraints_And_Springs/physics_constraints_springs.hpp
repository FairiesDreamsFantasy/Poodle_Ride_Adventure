/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file physics_constraints_springs.hpp
 * @brief C++20 critically-damped spring, Verlet chain, and Head-Stability coupler.
 */

#ifndef PRA_ENGINE_PHYSICS_CONSTRAINTS_SPRINGS_HPP
#define PRA_ENGINE_PHYSICS_CONSTRAINTS_SPRINGS_HPP

#include <cstdint>
#include "physics_constraints_springs.h"

namespace pra::engine::physics {

class Spring1D {
public:
    Spring1D(double initial = 0.0, double omega = 12.0, double damping_ratio = 1.0) noexcept;

    void set_target(double target) noexcept { spring_.target = target; }
    void step_critical_exact(double dt_sec) noexcept;
    void step_rk4(double dt_sec) noexcept;

    double position() const noexcept { return spring_.position; }
    double velocity() const noexcept { return spring_.velocity; }
    double energy(double mass = 1.0) const noexcept;

private:
    PraSpring1D spring_{};
};

class VerletLeadChain {
public:
    VerletLeadChain(std::int32_t nodes, double start_x, double start_y, double seg_len_ft, double gravity = 32.174) noexcept;

    void step(double anchor_x, double anchor_y, bool pin_end, double end_x, double end_y, double dt_sec, std::int32_t iters = 8) noexcept;
    const PraVerletChain &raw() const noexcept { return chain_; }

private:
    PraVerletChain chain_{};
};

class RiderPoodleCoupler {
public:
    RiderPoodleCoupler() noexcept;
    void step(double poodle_rhythm_y, double target_rider_lean_y, bool collar_grasped, double dt_sec) noexcept;
    double head_y_offset() const noexcept { return state_.poodle_head_y_offset; }
    double rider_lean_y() const noexcept { return state_.rider_lean_y_offset; }
    double collar_tension() const noexcept { return state_.collar_tension_spring.position; }

private:
    PraRiderCouplingState state_{};
};

} // namespace pra::engine::physics

#endif /* PRA_ENGINE_PHYSICS_CONSTRAINTS_SPRINGS_HPP */

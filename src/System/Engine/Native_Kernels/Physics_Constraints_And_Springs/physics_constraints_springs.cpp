/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file physics_constraints_springs.cpp
 * @brief C++20 wrapper for springs, Verlet chains, and Head-Stability rider coupling.
 */

#include "physics_constraints_springs.hpp"

namespace pra::engine::physics {

Spring1D::Spring1D(double initial, double omega, double damping_ratio) noexcept {
    spring_.position = initial;
    spring_.velocity = 0.0;
    spring_.target = initial;
    spring_.omega_rad_s = (omega > 1.0e-6) ? omega : 12.0;
    spring_.damping_ratio = (damping_ratio >= 0.0) ? damping_ratio : 1.0;
}

void Spring1D::step_critical_exact(double dt_sec) noexcept {
    pra_spring_step_critical_exact(&spring_, dt_sec);
}

void Spring1D::step_rk4(double dt_sec) noexcept {
    pra_spring_step_rk4(&spring_, dt_sec);
}

double Spring1D::energy(double mass) const noexcept {
    return pra_spring_energy(&spring_, mass);
}

VerletLeadChain::VerletLeadChain(std::int32_t nodes,
                                 double start_x, double start_y,
                                 double seg_len_ft,
                                 double gravity) noexcept {
    pra_verlet_chain_init(&chain_, nodes, start_x, start_y, seg_len_ft, gravity);
}

void VerletLeadChain::step(double anchor_x, double anchor_y,
                           bool pin_end,
                           double end_x, double end_y,
                           double dt_sec,
                           std::int32_t iters) noexcept {
    pra_verlet_chain_step(&chain_, anchor_x, anchor_y, pin_end ? 1 : 0, end_x, end_y, dt_sec, iters);
}

RiderPoodleCoupler::RiderPoodleCoupler() noexcept {
    pra_rider_coupling_init(&state_);
}

void RiderPoodleCoupler::step(double poodle_rhythm_y,
                              double target_rider_lean_y,
                              bool collar_grasped,
                              double dt_sec) noexcept {
    pra_rider_coupling_step(&state_, poodle_rhythm_y, target_rider_lean_y, collar_grasped ? 1 : 0, dt_sec);
}

} // namespace pra::engine::physics

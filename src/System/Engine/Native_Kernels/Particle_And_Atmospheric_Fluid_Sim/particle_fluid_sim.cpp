/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file particle_fluid_sim.cpp
 * @brief C++20 wrapper for bounded atmospheric particle simulation.
 */

#include "particle_fluid_sim.hpp"

namespace pra::engine::particles {

AtmosphericParticlePool::AtmosphericParticlePool(std::uint32_t cap) noexcept {
    pra_psys_init(&sys_, cap);
}

void AtmosphericParticlePool::set_wind(const PraWindField &wind) noexcept {
    pra_psys_set_wind(&sys_, &wind);
}

void AtmosphericParticlePool::spawn(std::uint8_t kind, double x, double y, double z,
                                    double vx, double vy, double vz, double life_sec, double size_px) noexcept {
    pra_psys_spawn(&sys_, kind, x, y, z, vx, vy, vz, life_sec, size_px);
}

void AtmosphericParticlePool::emit_landing_burst(std::uint8_t kind, double x, double y,
                                                 double impact_speed_fps, std::uint32_t count) noexcept {
    pra_psys_emit_landing_burst(&sys_, kind, x, y, impact_speed_fps, count);
}

void AtmosphericParticlePool::step(double dt_sec) noexcept {
    pra_psys_step(&sys_, dt_sec);
}

void AtmosphericParticlePool::clear() noexcept {
    pra_psys_clear(&sys_);
}

} // namespace pra::engine::particles

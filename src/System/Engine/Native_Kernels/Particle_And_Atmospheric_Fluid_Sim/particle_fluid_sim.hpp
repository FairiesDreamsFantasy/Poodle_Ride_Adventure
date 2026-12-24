/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file particle_fluid_sim.hpp
 * @brief C++20 fixed-pool atmospheric particle engine with Lamb-Oseen wind field.
 */

#ifndef PRA_ENGINE_PARTICLE_FLUID_SIM_HPP
#define PRA_ENGINE_PARTICLE_FLUID_SIM_HPP

#include <cstdint>
#include "particle_fluid_sim.h"

namespace pra::engine::particles {

class AtmosphericParticlePool {
public:
    explicit AtmosphericParticlePool(std::uint32_t cap = 160u) noexcept;

    void set_wind(const PraWindField &wind) noexcept;
    void spawn(std::uint8_t kind, double x, double y, double z,
               double vx, double vy, double vz, double life_sec, double size_px = 3.0) noexcept;
    void emit_landing_burst(std::uint8_t kind, double x, double y, double impact_speed_fps, std::uint32_t count = 10u) noexcept;
    void step(double dt_sec) noexcept;
    void clear() noexcept;

    std::uint32_t active_count() const noexcept { return sys_.active_count; }
    const PraParticleSystem &raw() const noexcept { return sys_; }

private:
    PraParticleSystem sys_{};
};

} // namespace pra::engine::particles

#endif /* PRA_ENGINE_PARTICLE_FLUID_SIM_HPP */

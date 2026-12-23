/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file deterministic_ecs_events.hpp
 * @brief C++20 strongly-typed generational ECS registry & event dispatcher.
 */

#ifndef PRA_ENGINE_DETERMINISTIC_ECS_EVENTS_HPP
#define PRA_ENGINE_DETERMINISTIC_ECS_EVENTS_HPP

#include <cstdint>
#include <optional>
#include <vector>
#include "deterministic_ecs_events.h"

namespace pra::engine::ecs {

class World {
public:
    World() noexcept;

    PraEntityHandle spawn(std::uint64_t initial_mask = PRA_COMP_TRANSFORM) noexcept;
    bool destroy(PraEntityHandle handle) noexcept;
    bool is_alive(PraEntityHandle handle) const noexcept;

    bool set_local_transform(PraEntityHandle handle, double x, double y, double z, double yaw) noexcept;
    bool set_velocity(PraEntityHandle handle, double vx, double vy, double vz, double yaw_rate) noexcept;
    bool set_parent(PraEntityHandle child, PraEntityHandle parent) noexcept;

    std::optional<PraTransformComp> transform(PraEntityHandle handle) const noexcept;
    std::vector<PraEntityHandle> query(std::uint64_t required_mask, std::uint64_t excluded_mask = 0ULL) const;

    void step_physics(double dt_sec) noexcept;
    std::uint16_t active_count() const noexcept { return world_.active_count; }

private:
    PraEcsWorld world_{};
};

class EventBus {
public:
    EventBus() noexcept;

    bool push(std::uint16_t type,
              std::uint16_t priority,
              PraEntityHandle source,
              PraEntityHandle target,
              double timestamp_sec,
              double payload_a = 0.0,
              double payload_b = 0.0) noexcept;

    std::optional<PraEngineEvent> pop() noexcept;
    void flush_type(std::uint16_t type) noexcept;
    std::uint32_t size() const noexcept;

private:
    PraEventBus bus_{};
};

} // namespace pra::engine::ecs

#endif /* PRA_ENGINE_DETERMINISTIC_ECS_EVENTS_HPP */

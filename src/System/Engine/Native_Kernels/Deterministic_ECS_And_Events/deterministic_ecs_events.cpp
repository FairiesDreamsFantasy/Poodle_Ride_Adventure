/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file deterministic_ecs_events.cpp
 * @brief C++20 wrapper for generational sparse-set ECS and deterministic event bus.
 */

#include "deterministic_ecs_events.hpp"

namespace pra::engine::ecs {

World::World() noexcept {
    pra_ecs_world_init(&world_);
}

PraEntityHandle World::spawn(std::uint64_t initial_mask) noexcept {
    return pra_ecs_spawn(&world_, initial_mask);
}

bool World::destroy(PraEntityHandle handle) noexcept {
    return pra_ecs_destroy(&world_, handle) == PRA_ECS_ERR_OK;
}

bool World::is_alive(PraEntityHandle handle) const noexcept {
    return pra_ecs_is_alive(&world_, handle) != 0;
}

bool World::set_local_transform(PraEntityHandle handle, double x, double y, double z, double yaw) noexcept {
    return pra_ecs_set_local_transform(&world_, handle, x, y, z, yaw) == PRA_ECS_ERR_OK;
}

bool World::set_velocity(PraEntityHandle handle, double vx, double vy, double vz, double yaw_rate) noexcept {
    if (!is_alive(handle)) {
        return false;
    }
    std::uint16_t idx = pra_ecs_handle_index(handle);
    world_.velocities[idx] = PraVelocityComp{vx, vy, vz, yaw_rate};
    world_.masks[idx] |= PRA_COMP_VELOCITY;
    return true;
}

bool World::set_parent(PraEntityHandle child, PraEntityHandle parent) noexcept {
    return pra_ecs_set_parent(&world_, child, parent) == PRA_ECS_ERR_OK;
}

std::optional<PraTransformComp> World::transform(PraEntityHandle handle) const noexcept {
    if (!is_alive(handle)) {
        return std::nullopt;
    }
    return world_.transforms[pra_ecs_handle_index(handle)];
}

std::vector<PraEntityHandle> World::query(std::uint64_t required_mask, std::uint64_t excluded_mask) const {
    std::vector<PraEntityHandle> out(PRA_ECS_MAX_ENTITIES);
    std::size_t count = 0;
    pra_ecs_query(&world_, required_mask, excluded_mask, out.data(), out.size(), &count);
    out.resize(count);
    return out;
}

void World::step_physics(double dt_sec) noexcept {
    pra_ecs_integrate_velocities(&world_, dt_sec);
    pra_ecs_propagate_transforms(&world_);
}

EventBus::EventBus() noexcept {
    pra_evt_bus_init(&bus_);
}

bool EventBus::push(std::uint16_t type,
                    std::uint16_t priority,
                    PraEntityHandle source,
                    PraEntityHandle target,
                    double timestamp_sec,
                    double payload_a,
                    double payload_b) noexcept {
    return pra_evt_bus_push(&bus_, type, priority, source, target, timestamp_sec, payload_a, payload_b) == PRA_ECS_ERR_OK;
}

std::optional<PraEngineEvent> EventBus::pop() noexcept {
    PraEngineEvent evt{};
    if (pra_evt_bus_pop(&bus_, &evt) == PRA_ECS_ERR_OK) {
        return evt;
    }
    return std::nullopt;
}

void EventBus::flush_type(std::uint16_t type) noexcept {
    pra_evt_bus_flush_type(&bus_, type);
}

std::uint32_t EventBus::size() const noexcept {
    return pra_evt_bus_count(&bus_);
}

} // namespace pra::engine::ecs

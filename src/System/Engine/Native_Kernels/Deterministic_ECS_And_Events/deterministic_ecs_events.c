/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file deterministic_ecs_events.c
 * @brief Deterministic C11 implementation of generational sparse-set ECS,
 *        hierarchical transform propagation, and FIFO event bus.
 */

#include "deterministic_ecs_events.h"
#include <math.h>
#include <string.h>

int32_t pra_ecs_world_init(PraEcsWorld *world) {
    if (!world) {
        return PRA_ECS_ERR_INVALID_ARG;
    }
    memset(world, 0, sizeof(*world));
    for (uint16_t i = 0; i < PRA_ECS_MAX_ENTITIES; ++i) {
        world->generations[i] = 1u;
        world->free_list[i] = (uint16_t)(PRA_ECS_MAX_ENTITIES - 1u - i);
        world->transforms[i].parent = PRA_ECS_INVALID_HANDLE;
    }
    world->free_count = PRA_ECS_MAX_ENTITIES;
    world->active_count = 0u;
    return PRA_ECS_ERR_OK;
}

int32_t pra_ecs_is_alive(const PraEcsWorld *world, PraEntityHandle handle) {
    if (!world || handle == PRA_ECS_INVALID_HANDLE) {
        return 0;
    }
    uint16_t idx = pra_ecs_handle_index(handle);
    uint16_t gen = pra_ecs_handle_gen(handle);
    if (idx >= PRA_ECS_MAX_ENTITIES) {
        return 0;
    }
    return (world->alive[idx] != 0u && world->generations[idx] == gen) ? 1 : 0;
}

PraEntityHandle pra_ecs_spawn(PraEcsWorld *world, uint64_t initial_mask) {
    if (!world || world->free_count == 0u) {
        return PRA_ECS_INVALID_HANDLE;
    }
    uint16_t idx = world->free_list[--world->free_count];
    world->alive[idx] = 1u;
    world->masks[idx] = initial_mask;
    memset(&world->transforms[idx], 0, sizeof(PraTransformComp));
    world->transforms[idx].parent = PRA_ECS_INVALID_HANDLE;
    world->transforms[idx].dirty = 1u;
    memset(&world->velocities[idx], 0, sizeof(PraVelocityComp));

    uint16_t dpos = world->active_count++;
    world->dense_slots[dpos] = idx;
    world->sparse_pos[idx] = dpos;

    return pra_ecs_make_handle(idx, world->generations[idx]);
}

int32_t pra_ecs_destroy(PraEcsWorld *world, PraEntityHandle handle) {
    if (!world) {
        return PRA_ECS_ERR_INVALID_ARG;
    }
    if (!pra_ecs_is_alive(world, handle)) {
        return PRA_ECS_ERR_STALE_HANDLE;
    }
    uint16_t idx = pra_ecs_handle_index(handle);
    world->alive[idx] = 0u;
    world->masks[idx] = 0ULL;
    world->generations[idx]++;
    if (world->generations[idx] == 0u) {
        world->generations[idx] = 1u;
    }

    uint16_t dpos = world->sparse_pos[idx];
    uint16_t last_dpos = --world->active_count;
    if (dpos != last_dpos) {
        uint16_t moved_idx = world->dense_slots[last_dpos];
        world->dense_slots[dpos] = moved_idx;
        world->sparse_pos[moved_idx] = dpos;
    }
    world->free_list[world->free_count++] = idx;

    /* Detach any children pointing to destroyed parent */
    for (uint16_t i = 0; i < world->active_count; ++i) {
        uint16_t cidx = world->dense_slots[i];
        if (world->transforms[cidx].parent == handle) {
            world->transforms[cidx].parent = PRA_ECS_INVALID_HANDLE;
            world->transforms[cidx].dirty = 1u;
        }
    }
    return PRA_ECS_ERR_OK;
}

int32_t pra_ecs_add_components(PraEcsWorld *world, PraEntityHandle handle, uint64_t mask) {
    if (!world) return PRA_ECS_ERR_INVALID_ARG;
    if (!pra_ecs_is_alive(world, handle)) return PRA_ECS_ERR_STALE_HANDLE;
    world->masks[pra_ecs_handle_index(handle)] |= mask;
    return PRA_ECS_ERR_OK;
}

int32_t pra_ecs_remove_components(PraEcsWorld *world, PraEntityHandle handle, uint64_t mask) {
    if (!world) return PRA_ECS_ERR_INVALID_ARG;
    if (!pra_ecs_is_alive(world, handle)) return PRA_ECS_ERR_STALE_HANDLE;
    world->masks[pra_ecs_handle_index(handle)] &= ~mask;
    return PRA_ECS_ERR_OK;
}

uint64_t pra_ecs_get_mask(const PraEcsWorld *world, PraEntityHandle handle) {
    if (!pra_ecs_is_alive(world, handle)) return 0ULL;
    return world->masks[pra_ecs_handle_index(handle)];
}

int32_t pra_ecs_query(const PraEcsWorld *world,
                      uint64_t required_mask,
                      uint64_t excluded_mask,
                      PraEntityHandle *out_handles,
                      size_t max_out,
                      size_t *out_count) {
    if (!world || !out_count) {
        return PRA_ECS_ERR_INVALID_ARG;
    }
    size_t found = 0;
    for (uint16_t i = 0; i < world->active_count; ++i) {
        uint16_t idx = world->dense_slots[i];
        uint64_t m = world->masks[idx];
        if ((m & required_mask) == required_mask && (m & excluded_mask) == 0ULL) {
            if (out_handles && found < max_out) {
                out_handles[found] = pra_ecs_make_handle(idx, world->generations[idx]);
            }
            found++;
        }
    }
    *out_count = found;
    return PRA_ECS_ERR_OK;
}

int32_t pra_ecs_set_local_transform(PraEcsWorld *world,
                                    PraEntityHandle handle,
                                    double x_ft, double y_ft, double z_ft,
                                    double yaw_rad) {
    if (!world) return PRA_ECS_ERR_INVALID_ARG;
    if (!pra_ecs_is_alive(world, handle)) return PRA_ECS_ERR_STALE_HANDLE;
    uint16_t idx = pra_ecs_handle_index(handle);
    PraTransformComp *t = &world->transforms[idx];
    t->local_x_ft = x_ft;
    t->local_y_ft = y_ft;
    t->local_z_ft = z_ft;
    t->local_yaw_rad = yaw_rad;
    t->dirty = 1u;
    return PRA_ECS_ERR_OK;
}

int32_t pra_ecs_set_parent(PraEcsWorld *world,
                           PraEntityHandle child,
                           PraEntityHandle parent) {
    if (!world) return PRA_ECS_ERR_INVALID_ARG;
    if (!pra_ecs_is_alive(world, child)) return PRA_ECS_ERR_STALE_HANDLE;
    if (parent != PRA_ECS_INVALID_HANDLE && !pra_ecs_is_alive(world, parent)) {
        return PRA_ECS_ERR_STALE_HANDLE;
    }
    if (child == parent) {
        return PRA_ECS_ERR_INVALID_ARG;
    }
    /* Guard against hierarchy cycles */
    PraEntityHandle cursor = parent;
    for (int32_t depth = 0; depth < PRA_ECS_MAX_ENTITIES && cursor != PRA_ECS_INVALID_HANDLE; ++depth) {
        if (cursor == child) {
            return PRA_ECS_ERR_INVALID_ARG;
        }
        if (!pra_ecs_is_alive(world, cursor)) {
            break;
        }
        cursor = world->transforms[pra_ecs_handle_index(cursor)].parent;
    }
    uint16_t cidx = pra_ecs_handle_index(child);
    world->transforms[cidx].parent = parent;
    world->transforms[cidx].dirty = 1u;
    return PRA_ECS_ERR_OK;
}

static void resolve_world_transform(PraEcsWorld *world, uint16_t idx, uint8_t *resolved, int32_t depth) {
    if (resolved[idx] || depth > 16) {
        return;
    }
    PraTransformComp *t = &world->transforms[idx];
    if (t->parent == PRA_ECS_INVALID_HANDLE || !pra_ecs_is_alive(world, t->parent)) {
        t->world_x_ft = t->local_x_ft;
        t->world_y_ft = t->local_y_ft;
        t->world_z_ft = t->local_z_ft;
        t->world_yaw_rad = t->local_yaw_rad;
    } else {
        uint16_t pidx = pra_ecs_handle_index(t->parent);
        resolve_world_transform(world, pidx, resolved, depth + 1);
        const PraTransformComp *p = &world->transforms[pidx];
        double c = cos(p->world_yaw_rad);
        double s = sin(p->world_yaw_rad);
        t->world_x_ft = p->world_x_ft + t->local_x_ft * c - t->local_y_ft * s;
        t->world_y_ft = p->world_y_ft + t->local_x_ft * s + t->local_y_ft * c;
        t->world_z_ft = p->world_z_ft + t->local_z_ft;
        t->world_yaw_rad = p->world_yaw_rad + t->local_yaw_rad;
    }
    t->dirty = 0u;
    resolved[idx] = 1u;
}

int32_t pra_ecs_propagate_transforms(PraEcsWorld *world) {
    if (!world) return PRA_ECS_ERR_INVALID_ARG;
    uint8_t resolved[PRA_ECS_MAX_ENTITIES];
    memset(resolved, 0, sizeof(resolved));
    for (uint16_t i = 0; i < world->active_count; ++i) {
        uint16_t idx = world->dense_slots[i];
        if ((world->masks[idx] & PRA_COMP_TRANSFORM) != 0ULL) {
            resolve_world_transform(world, idx, resolved, 0);
        }
    }
    return PRA_ECS_ERR_OK;
}

int32_t pra_ecs_integrate_velocities(PraEcsWorld *world, double dt_sec) {
    if (!world || !(dt_sec >= 0.0)) {
        return PRA_ECS_ERR_INVALID_ARG;
    }
    uint64_t need = PRA_COMP_TRANSFORM | PRA_COMP_VELOCITY;
    for (uint16_t i = 0; i < world->active_count; ++i) {
        uint16_t idx = world->dense_slots[i];
        if ((world->masks[idx] & need) == need) {
            PraTransformComp *t = &world->transforms[idx];
            const PraVelocityComp *v = &world->velocities[idx];
            t->local_x_ft += v->vx_fps * dt_sec;
            t->local_y_ft += v->vy_fps * dt_sec;
            t->local_z_ft += v->vz_fps * dt_sec;
            t->local_yaw_rad += v->yaw_rate_rps * dt_sec;
            t->dirty = 1u;
        }
    }
    return PRA_ECS_ERR_OK;
}

int32_t pra_evt_bus_init(PraEventBus *bus) {
    if (!bus) return PRA_ECS_ERR_INVALID_ARG;
    memset(bus, 0, sizeof(*bus));
    bus->next_sequence_id = 1u;
    return PRA_ECS_ERR_OK;
}

int32_t pra_evt_bus_push(PraEventBus *bus,
                         uint16_t event_type,
                         uint16_t priority,
                         PraEntityHandle source,
                         PraEntityHandle target,
                         double timestamp_sec,
                         double payload_a,
                         double payload_b) {
    if (!bus) return PRA_ECS_ERR_INVALID_ARG;
    if (bus->count >= PRA_ECS_MAX_EVENTS) {
        bus->dropped_count++;
        return PRA_ECS_ERR_QUEUE_FULL;
    }
    PraEngineEvent *e = &bus->buffer[bus->tail];
    e->sequence_id = bus->next_sequence_id++;
    e->event_type = event_type;
    e->priority = priority;
    e->source = source;
    e->target = target;
    e->timestamp_sec = timestamp_sec;
    e->payload_a = payload_a;
    e->payload_b = payload_b;
    bus->tail = (bus->tail + 1u) % PRA_ECS_MAX_EVENTS;
    bus->count++;
    return PRA_ECS_ERR_OK;
}

int32_t pra_evt_bus_pop(PraEventBus *bus, PraEngineEvent *out_event) {
    if (!bus || !out_event) return PRA_ECS_ERR_INVALID_ARG;
    if (bus->count == 0u) return PRA_ECS_ERR_QUEUE_EMPTY;
    *out_event = bus->buffer[bus->head];
    bus->head = (bus->head + 1u) % PRA_ECS_MAX_EVENTS;
    bus->count--;
    return PRA_ECS_ERR_OK;
}

int32_t pra_evt_bus_flush_type(PraEventBus *bus, uint16_t event_type) {
    if (!bus) return PRA_ECS_ERR_INVALID_ARG;
    PraEngineEvent kept[PRA_ECS_MAX_EVENTS];
    uint32_t kept_count = 0u;
    uint32_t n = bus->count;
    for (uint32_t i = 0; i < n; ++i) {
        uint32_t pos = (bus->head + i) % PRA_ECS_MAX_EVENTS;
        if (bus->buffer[pos].event_type != event_type) {
            kept[kept_count++] = bus->buffer[pos];
        }
    }
    for (uint32_t i = 0; i < kept_count; ++i) {
        bus->buffer[i] = kept[i];
    }
    bus->head = 0u;
    bus->tail = kept_count % PRA_ECS_MAX_EVENTS;
    bus->count = kept_count;
    return PRA_ECS_ERR_OK;
}

uint32_t pra_evt_bus_count(const PraEventBus *bus) {
    return bus ? bus->count : 0u;
}

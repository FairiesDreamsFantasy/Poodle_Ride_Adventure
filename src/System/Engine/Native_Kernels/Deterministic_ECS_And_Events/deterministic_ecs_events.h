/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file deterministic_ecs_events.h
 * @brief Generational-index sparse-set ECS registry, 64-bit component mask
 *        queries, dirty-transform hierarchy propagation, and deterministic
 *        FIFO event bus ring buffer.
 */

#ifndef PRA_ENGINE_DETERMINISTIC_ECS_EVENTS_H
#define PRA_ENGINE_DETERMINISTIC_ECS_EVENTS_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ECS_MAX_ENTITIES    256
#define PRA_ECS_MAX_EVENTS      256
#define PRA_ECS_INVALID_HANDLE  0xFFFFFFFFu

#define PRA_COMP_TRANSFORM      (1ULL << 0)
#define PRA_COMP_VELOCITY       (1ULL << 1)
#define PRA_COMP_POODLE         (1ULL << 2)
#define PRA_COMP_RIDER          (1ULL << 3)
#define PRA_COMP_COLLIDER       (1ULL << 4)
#define PRA_COMP_AUDIO_EMITTER  (1ULL << 5)
#define PRA_COMP_PORTAL         (1ULL << 6)
#define PRA_COMP_INTERACTABLE   (1ULL << 7)
#define PRA_COMP_HEAD_STABLE    (1ULL << 8)

#define PRA_EVT_NONE            0u
#define PRA_EVT_AREA_WARP       1u
#define PRA_EVT_JUMP_LAND       2u
#define PRA_EVT_INTERACT        3u
#define PRA_EVT_ELEVATOR_CHIME  4u
#define PRA_EVT_PAUSE_TOGGLE    5u
#define PRA_EVT_POODLE_SWITCH   6u

#define PRA_ECS_ERR_OK          0
#define PRA_ECS_ERR_INVALID_ARG (-1)
#define PRA_ECS_ERR_POOL_FULL   (-2)
#define PRA_ECS_ERR_STALE_HANDLE (-3)
#define PRA_ECS_ERR_QUEUE_FULL  (-4)
#define PRA_ECS_ERR_QUEUE_EMPTY (-5)

typedef uint32_t PraEntityHandle;

static inline uint16_t pra_ecs_handle_index(PraEntityHandle h) {
    return (uint16_t)(h & 0xFFFFu);
}

static inline uint16_t pra_ecs_handle_gen(PraEntityHandle h) {
    return (uint16_t)((h >> 16) & 0xFFFFu);
}

static inline PraEntityHandle pra_ecs_make_handle(uint16_t index, uint16_t gen) {
    return ((uint32_t)gen << 16) | (uint32_t)index;
}

typedef struct PraTransformComp {
    double local_x_ft;
    double local_y_ft;
    double local_z_ft;
    double local_yaw_rad;
    double world_x_ft;
    double world_y_ft;
    double world_z_ft;
    double world_yaw_rad;
    PraEntityHandle parent;
    uint8_t dirty;
} PraTransformComp;

typedef struct PraVelocityComp {
    double vx_fps;
    double vy_fps;
    double vz_fps;
    double yaw_rate_rps;
} PraVelocityComp;

typedef struct PraEcsWorld {
    uint16_t generations[PRA_ECS_MAX_ENTITIES];
    uint8_t  alive[PRA_ECS_MAX_ENTITIES];
    uint64_t masks[PRA_ECS_MAX_ENTITIES];
    uint16_t dense_slots[PRA_ECS_MAX_ENTITIES];
    uint16_t sparse_pos[PRA_ECS_MAX_ENTITIES];
    uint16_t free_list[PRA_ECS_MAX_ENTITIES];
    uint16_t active_count;
    uint16_t free_count;
    PraTransformComp transforms[PRA_ECS_MAX_ENTITIES];
    PraVelocityComp  velocities[PRA_ECS_MAX_ENTITIES];
} PraEcsWorld;

typedef struct PraEngineEvent {
    uint32_t        sequence_id;
    uint16_t        event_type;
    uint16_t        priority;
    PraEntityHandle source;
    PraEntityHandle target;
    double          timestamp_sec;
    double          payload_a;
    double          payload_b;
} PraEngineEvent;

typedef struct PraEventBus {
    PraEngineEvent buffer[PRA_ECS_MAX_EVENTS];
    uint32_t       head;
    uint32_t       tail;
    uint32_t       count;
    uint32_t       next_sequence_id;
    uint32_t       dropped_count;
} PraEventBus;

int32_t pra_ecs_world_init(PraEcsWorld *world);
PraEntityHandle pra_ecs_spawn(PraEcsWorld *world, uint64_t initial_mask);
int32_t pra_ecs_destroy(PraEcsWorld *world, PraEntityHandle handle);
int32_t pra_ecs_is_alive(const PraEcsWorld *world, PraEntityHandle handle);
int32_t pra_ecs_add_components(PraEcsWorld *world, PraEntityHandle handle, uint64_t mask);
int32_t pra_ecs_remove_components(PraEcsWorld *world, PraEntityHandle handle, uint64_t mask);
uint64_t pra_ecs_get_mask(const PraEcsWorld *world, PraEntityHandle handle);

int32_t pra_ecs_query(const PraEcsWorld *world,
                      uint64_t required_mask,
                      uint64_t excluded_mask,
                      PraEntityHandle *out_handles,
                      size_t max_out,
                      size_t *out_count);

int32_t pra_ecs_set_local_transform(PraEcsWorld *world,
                                    PraEntityHandle handle,
                                    double x_ft, double y_ft, double z_ft,
                                    double yaw_rad);

int32_t pra_ecs_set_parent(PraEcsWorld *world,
                           PraEntityHandle child,
                           PraEntityHandle parent);

int32_t pra_ecs_propagate_transforms(PraEcsWorld *world);
int32_t pra_ecs_integrate_velocities(PraEcsWorld *world, double dt_sec);

int32_t pra_evt_bus_init(PraEventBus *bus);
int32_t pra_evt_bus_push(PraEventBus *bus,
                         uint16_t event_type,
                         uint16_t priority,
                         PraEntityHandle source,
                         PraEntityHandle target,
                         double timestamp_sec,
                         double payload_a,
                         double payload_b);
int32_t pra_evt_bus_pop(PraEventBus *bus, PraEngineEvent *out_event);
int32_t pra_evt_bus_flush_type(PraEventBus *bus, uint16_t event_type);
uint32_t pra_evt_bus_count(const PraEventBus *bus);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_DETERMINISTIC_ECS_EVENTS_H */

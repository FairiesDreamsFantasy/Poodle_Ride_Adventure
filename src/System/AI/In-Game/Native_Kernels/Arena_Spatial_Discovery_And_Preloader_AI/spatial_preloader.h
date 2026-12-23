/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Arena Spatial Discovery & Predictive Preloader AI (C11 Header)
 * Subsystem: src/System/AI/In-Game/Native_Kernels/Arena_Spatial_Discovery_And_Preloader_AI
 *
 * Implements:
 *  - Morton 2D Z-order spatial hashing (bit-interleaving)
 *  - 2D field-of-view frustum & portal aperture visibility culling
 *  - Velocity-extrapolated predictive chunk priority scoring
 *  - Jetsam-safe LRU cache with strict byte budget and Level-0 pinning
 */

#ifndef PRA_AI_STREAM_H
#define PRA_AI_STREAM_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_STREAM_MAX_SECTORS        64U
#define PRA_AI_STREAM_MAX_PORTALS        32U
#define PRA_AI_STREAM_DEFAULT_BUDGET_MB  96U
#define PRA_AI_STREAM_DEFAULT_BUDGET_B   ((uint64_t)(PRA_AI_STREAM_DEFAULT_BUDGET_MB) * 1024ULL * 1024ULL)

typedef enum pra_ai_stream_state {
    PRA_AI_STREAM_UNLOADED   = 0,
    PRA_AI_STREAM_QUEUED     = 1,
    PRA_AI_STREAM_RESIDENT   = 2,
    PRA_AI_STREAM_PINNED     = 3
} pra_ai_stream_state_t;

typedef struct pra_ai_stream_aabb {
    double min_x;
    double min_y;
    double max_x;
    double max_y;
} pra_ai_stream_aabb_t;

typedef struct pra_ai_stream_portal {
    uint32_t portal_id;
    uint32_t from_sector;
    uint32_t to_sector;
    double   ax;
    double   ay;
    double   bx;
    double   by;
    uint8_t  is_open;
} pra_ai_stream_portal_t;

typedef struct pra_ai_stream_sector {
    uint32_t              sector_id;
    uint32_t              level_index;
    uint64_t              morton_key;
    pra_ai_stream_aabb_t  bounds;
    uint64_t              resident_bytes;
    uint64_t              last_touch_tick;
    double                priority_score;
    pra_ai_stream_state_t state;
    uint8_t               discovered;
    uint8_t               visible_now;
} pra_ai_stream_sector_t;

typedef struct pra_ai_stream_observer {
    double   x;
    double   y;
    double   vx;
    double   vy;
    double   heading_rad;
    double   fov_rad;
    double   max_view_dist;
    double   lookahead_sec;
    uint32_t current_level;
    uint64_t tick;
} pra_ai_stream_observer_t;

typedef struct pra_ai_stream_plan {
    uint32_t load_ids[PRA_AI_STREAM_MAX_SECTORS];
    size_t   load_count;
    uint32_t evict_ids[PRA_AI_STREAM_MAX_SECTORS];
    size_t   evict_count;
    uint64_t projected_bytes;
    uint32_t visible_count;
    uint32_t discovered_count;
} pra_ai_stream_plan_t;

typedef struct pra_ai_stream_engine {
    pra_ai_stream_sector_t sectors[PRA_AI_STREAM_MAX_SECTORS];
    size_t                 sector_count;
    pra_ai_stream_portal_t portals[PRA_AI_STREAM_MAX_PORTALS];
    size_t                 portal_count;
    uint64_t               budget_bytes;
    uint64_t               resident_bytes;
    uint64_t               eviction_events;
    uint64_t               preload_hits;
} pra_ai_stream_engine_t;

uint64_t pra_ai_stream_morton_encode(uint32_t gx, uint32_t gy);
void     pra_ai_stream_morton_decode(uint64_t code, uint32_t *out_gx, uint32_t *out_gy);

void     pra_ai_stream_init(pra_ai_stream_engine_t *eng, uint64_t budget_bytes);
int      pra_ai_stream_register_sector(pra_ai_stream_engine_t *eng,
                                       uint32_t sector_id,
                                       uint32_t level_index,
                                       pra_ai_stream_aabb_t bounds,
                                       uint64_t byte_footprint,
                                       uint8_t pin_level_zero);
int      pra_ai_stream_register_portal(pra_ai_stream_engine_t *eng,
                                       const pra_ai_stream_portal_t *portal);

double   pra_ai_stream_aabb_distance(const pra_ai_stream_aabb_t *box, double px, double py);
int      pra_ai_stream_aabb_in_frustum(const pra_ai_stream_aabb_t *box,
                                       const pra_ai_stream_observer_t *obs);
int      pra_ai_stream_portal_visible(const pra_ai_stream_portal_t *portal,
                                      const pra_ai_stream_observer_t *obs);

double   pra_ai_stream_score_sector(const pra_ai_stream_sector_t *sec,
                                    const pra_ai_stream_observer_t *obs,
                                    uint8_t portal_reachable);

int      pra_ai_stream_step(pra_ai_stream_engine_t *eng,
                            const pra_ai_stream_observer_t *obs,
                            size_t max_loads_per_tick,
                            pra_ai_stream_plan_t *out_plan);

double   pra_ai_stream_discovery_ratio(const pra_ai_stream_engine_t *eng,
                                       uint32_t level_index);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_STREAM_H */

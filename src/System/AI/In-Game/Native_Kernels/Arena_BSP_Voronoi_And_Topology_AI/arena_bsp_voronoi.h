/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AI_ARENA_BSP_VORONOI_H
#define PRA_AI_ARENA_BSP_VORONOI_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_ARENA_MAX_ROOMS      32u
#define PRA_AI_ARENA_MAX_SEEDS      24u
#define PRA_AI_ARENA_MIN_PATH_FT    12.0
#define PRA_AI_ARENA_MIN_ARCH_FT    14.0

typedef enum PraAiArenaTopologyMode {
    PRA_AI_TOPO_PATH = 0,
    PRA_AI_TOPO_EXPLORATORY = 1,
    PRA_AI_TOPO_DUAL_HYBRID = 2,
    PRA_AI_TOPO_TUNNEL_PATH = 3,
    PRA_AI_TOPO_BRIDGE_CONNECTOR = 4,
    PRA_AI_TOPO_TERRACED_SANCTUARY = 5
} PraAiArenaTopologyMode;

typedef struct PraAiRect2D {
    double x;
    double y;
    double w;
    double h;
} PraAiRect2D;

typedef struct PraAiPoint2D {
    double x;
    double y;
} PraAiPoint2D;

typedef struct PraAiBspPlan {
    uint32_t room_count;
    PraAiRect2D rooms[PRA_AI_ARENA_MAX_ROOMS];
    double total_room_area_ft2;
    double coverage_ratio;
} PraAiBspPlan;

typedef struct PraAiTopologyAudit {
    bool valid;
    bool path_width_ok;
    bool bridge_span_ok;
    bool arch_clearance_ok;
    double bridge_length_ft;
} PraAiTopologyAudit;

uint64_t pra_ai_arena_xorshift64(uint64_t *state);

PraAiBspPlan pra_ai_arena_generate_bsp(
    double arena_w_ft,
    double arena_h_ft,
    double min_room_ft,
    uint32_t max_depth,
    uint64_t seed
);

uint32_t pra_ai_arena_lloyd_voronoi(
    PraAiPoint2D *seeds,
    uint32_t seed_count,
    double arena_w_ft,
    double arena_h_ft,
    uint32_t grid_res,
    uint32_t iterations
);

PraAiTopologyAudit pra_ai_arena_audit_topology(
    PraAiArenaTopologyMode mode,
    double corridor_width_ft,
    double ceiling_height_ft,
    double river_start_y_ft,
    double river_end_y_ft,
    double bridge_start_y_ft,
    double bridge_end_y_ft
);

bool pra_ai_arena_inspiration_country_allowed(const char *country_name);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_ARENA_BSP_VORONOI_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (C11 Header)
 * 8-way octile A* grid pathfinding with corner-cutting guard, Cedella continuous
 * 180 deg/s steering & 45-degree sector announcements, discrete arrow snapping,
 * and Tea Room / Sky Ramp obstacle clearance verification.
 */
#ifndef PRA_AI_NAV_ASTAR_H
#define PRA_AI_NAV_ASTAR_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_NAV_MAX_GRID_DIM       32u
#define PRA_AI_NAV_MAX_CELLS          1024u
#define PRA_AI_NAV_MAX_PATH_NODES     256u
#define PRA_AI_NAV_CEDELLA_DEG_PER_S  180.0
#define PRA_AI_NAV_SECTOR_STEP_DEG    45.0
#define PRA_AI_NAV_SKY_RAMP_WIDTH_FT  19.5

typedef struct {
    int32_t x;
    int32_t y;
} pra_ai_nav_point_t;

typedef struct {
    uint32_t width;
    uint32_t height;
    uint8_t  blocked[PRA_AI_NAV_MAX_CELLS]; /* 0 = walkable, 1 = blocked */
} pra_ai_nav_grid_t;

typedef struct {
    int32_t            found;
    uint32_t           expanded_nodes;
    double             total_cost;
    size_t             path_len;
    pra_ai_nav_point_t path[PRA_AI_NAV_MAX_PATH_NODES];
} pra_ai_nav_path_result_t;

typedef struct {
    double  heading_deg;
    int32_t sector_index;          /* 0..7 (N, NE, E, SE, S, SW, W, NW) */
    int32_t announce_sector_change;
    double  vel_x;
    double  vel_y;
} pra_ai_nav_steering_state_t;

typedef struct {
    double center_x;
    double center_y;
    double radius_ft;
} pra_ai_nav_obstacle_t;

void    pra_ai_nav_grid_init(pra_ai_nav_grid_t *grid, uint32_t width, uint32_t height);
void    pra_ai_nav_grid_set_blocked(pra_ai_nav_grid_t *grid, int32_t x, int32_t y, uint8_t is_blocked);
int32_t pra_ai_nav_grid_is_walkable(const pra_ai_nav_grid_t *grid, int32_t x, int32_t y);
double  pra_ai_nav_octile_heuristic(int32_t x0, int32_t y0, int32_t x1, int32_t y1);
int32_t pra_ai_nav_has_line_of_sight(
    const pra_ai_nav_grid_t *grid,
    int32_t x0, int32_t y0,
    int32_t x1, int32_t y1
);
pra_ai_nav_path_result_t pra_ai_nav_find_path_astar(
    const pra_ai_nav_grid_t *grid,
    pra_ai_nav_point_t       start,
    pra_ai_nav_point_t       goal
);
double  pra_ai_nav_normalize_deg(double deg);
int32_t pra_ai_nav_heading_sector(double deg);
pra_ai_nav_steering_state_t pra_ai_nav_step_cedella_joystick(
    double  current_heading_deg,
    int32_t rotate_dir,    /* -1 = numpad 4 (CCW), 0 = none, +1 = numpad 6 (CW) */
    double  forward_input, /* -1..+1 */
    double  speed_ft_s,
    double  dt_sec
);
pra_ai_nav_steering_state_t pra_ai_nav_step_discrete_arrow(
    double  current_heading_deg,
    int32_t turn_steps,    /* -1 = -45 deg, +1 = +45 deg */
    double  step_units
);
int32_t pra_ai_nav_verify_tea_room_clearance(
    const pra_ai_nav_obstacle_t *tables,
    size_t                       table_count,
    double                       doorway_threshold_ft,
    double                       corridor_y
);
int32_t pra_ai_nav_point_on_sky_ramp(double rel_x_ft, double ramp_width_ft);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_NAV_ASTAR_H */

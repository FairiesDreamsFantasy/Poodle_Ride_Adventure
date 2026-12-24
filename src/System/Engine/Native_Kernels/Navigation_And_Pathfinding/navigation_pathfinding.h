/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file navigation_pathfinding.h
 * @brief Weighted A* 8-way grid pathfinder, Bresenham supercover LOS,
 *        string-pulling path smoother, and Craig Reynolds steering kernels.
 *
 * Designed for deterministic, zero-heap-allocation execution on bounded 64x64
 * room navigation meshes (e.g., Rasta-Manor Foyer, Tea Room, Garden).
 */

#ifndef PRA_ENGINE_NAVIGATION_PATHFINDING_H
#define PRA_ENGINE_NAVIGATION_PATHFINDING_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_NAV_MAX_WIDTH       64
#define PRA_NAV_MAX_HEIGHT      64
#define PRA_NAV_MAX_NODES       (PRA_NAV_MAX_WIDTH * PRA_NAV_MAX_HEIGHT)
#define PRA_NAV_MAX_PATH        512
#define PRA_NAV_INVALID_NODE    (-1)

#define PRA_NAV_CELL_WALKABLE   0u
#define PRA_NAV_CELL_BLOCKED    1u
#define PRA_NAV_CELL_SLOW_MUD   2u
#define PRA_NAV_CELL_DOORWAY    3u

#define PRA_NAV_ERR_OK          0
#define PRA_NAV_ERR_INVALID_ARG (-1)
#define PRA_NAV_ERR_OUT_OF_BOUNDS (-2)
#define PRA_NAV_ERR_NO_PATH     (-3)
#define PRA_NAV_ERR_START_BLOCKED (-4)
#define PRA_NAV_ERR_GOAL_BLOCKED (-5)

typedef struct PraNavGrid {
    int32_t width;
    int32_t height;
    double  cell_size_ft;
    double  origin_x_ft;
    double  origin_y_ft;
    uint8_t cells[PRA_NAV_MAX_NODES];
} PraNavGrid;

typedef struct PraNavCoord {
    int32_t x;
    int32_t y;
} PraNavCoord;

typedef struct PraNavPoint2D {
    double x;
    double y;
} PraNavPoint2D;

typedef struct PraNavPathResult {
    int32_t     status;
    int32_t     length;
    int32_t     nodes_expanded;
    double      total_cost;
    PraNavCoord coords[PRA_NAV_MAX_PATH];
} PraNavPathResult;

typedef struct PraNavWorkspace {
    double   g_score[PRA_NAV_MAX_NODES];
    double   f_score[PRA_NAV_MAX_NODES];
    int32_t  came_from[PRA_NAV_MAX_NODES];
    uint8_t  state[PRA_NAV_MAX_NODES]; /* 0=unvisited, 1=open, 2=closed */
    int32_t  heap_nodes[PRA_NAV_MAX_NODES];
    int32_t  heap_pos[PRA_NAV_MAX_NODES];
    int32_t  heap_size;
} PraNavWorkspace;

typedef struct PraNavAgent {
    double x;
    double y;
    double vx;
    double vy;
    double max_speed_fps;
    double max_force_fps2;
    double mass;
    double arrival_radius_ft;
    double stop_radius_ft;
    double wander_angle_rad;
} PraNavAgent;

typedef struct PraNavSteeringOutput {
    double ax;
    double ay;
    double desired_vx;
    double desired_vy;
    double distance_to_target_ft;
    int32_t arrived;
} PraNavSteeringOutput;

int32_t pra_nav_grid_init(PraNavGrid *grid,
                          int32_t width,
                          int32_t height,
                          double cell_size_ft,
                          double origin_x_ft,
                          double origin_y_ft);

int32_t pra_nav_grid_set_cell(PraNavGrid *grid, int32_t x, int32_t y, uint8_t flags);
uint8_t pra_nav_grid_get_cell(const PraNavGrid *grid, int32_t x, int32_t y);
int32_t pra_nav_grid_set_rect(PraNavGrid *grid,
                              int32_t x0, int32_t y0,
                              int32_t x1, int32_t y1,
                              uint8_t flags);

int32_t pra_nav_world_to_cell(const PraNavGrid *grid,
                              double wx, double wy,
                              PraNavCoord *out_coord);

int32_t pra_nav_cell_to_world(const PraNavGrid *grid,
                              int32_t cx, int32_t cy,
                              PraNavPoint2D *out_world);

double pra_nav_octile_heuristic(int32_t x0, int32_t y0, int32_t x1, int32_t y1);

int32_t pra_nav_has_line_of_sight(const PraNavGrid *grid,
                                  int32_t x0, int32_t y0,
                                  int32_t x1, int32_t y1);

int32_t pra_nav_astar_find(const PraNavGrid *grid,
                           PraNavWorkspace *ws,
                           PraNavCoord start,
                           PraNavCoord goal,
                           double heuristic_weight,
                           PraNavPathResult *out_path);

int32_t pra_nav_smooth_path(const PraNavGrid *grid,
                            const PraNavPathResult *raw_path,
                            PraNavPathResult *out_smoothed);

double pra_nav_path_length_ft(const PraNavGrid *grid,
                              const PraNavPathResult *path);

int32_t pra_nav_steer_seek(const PraNavAgent *agent,
                           double target_x,
                           double target_y,
                           PraNavSteeringOutput *out_steer);

int32_t pra_nav_steer_arrive(const PraNavAgent *agent,
                             double target_x,
                             double target_y,
                             PraNavSteeringOutput *out_steer);

int32_t pra_nav_steer_flee(const PraNavAgent *agent,
                           double threat_x,
                           double threat_y,
                           double panic_radius_ft,
                           PraNavSteeringOutput *out_steer);

int32_t pra_nav_steer_avoid_circle(const PraNavAgent *agent,
                                   double obs_x,
                                   double obs_y,
                                   double obs_radius_ft,
                                   double lookahead_ft,
                                   PraNavSteeringOutput *out_steer);

int32_t pra_nav_agent_integrate(PraNavAgent *agent,
                                double ax,
                                double ay,
                                double dt_sec);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_NAVIGATION_PATHFINDING_H */

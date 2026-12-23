/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file navigation_pathfinding.c
 * @brief Deterministic C11 implementation of Weighted A*, binary min-heap,
 *        supercover Bresenham LOS, path smoothing, and Craig Reynolds steering.
 */

#include "navigation_pathfinding.h"
#include <math.h>
#include <string.h>

#define PRA_NAV_SQRT2 1.41421356237309504880
#define PRA_NAV_INF   1.0e30
#define PRA_NAV_EPS   1.0e-9

static inline int32_t nav_idx(const PraNavGrid *grid, int32_t x, int32_t y) {
    return y * grid->width + x;
}

static inline int32_t nav_in_bounds(const PraNavGrid *grid, int32_t x, int32_t y) {
    return (x >= 0 && y >= 0 && x < grid->width && y < grid->height);
}

static inline double nav_cell_traversal_cost(uint8_t flags) {
    if (flags == PRA_NAV_CELL_SLOW_MUD) {
        return 1.85;
    }
    if (flags == PRA_NAV_CELL_DOORWAY) {
        return 0.95;
    }
    return 1.0;
}

int32_t pra_nav_grid_init(PraNavGrid *grid,
                          int32_t width,
                          int32_t height,
                          double cell_size_ft,
                          double origin_x_ft,
                          double origin_y_ft) {
    if (!grid || width <= 0 || height <= 0 ||
        width > PRA_NAV_MAX_WIDTH || height > PRA_NAV_MAX_HEIGHT ||
        !(cell_size_ft > PRA_NAV_EPS)) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    grid->width = width;
    grid->height = height;
    grid->cell_size_ft = cell_size_ft;
    grid->origin_x_ft = origin_x_ft;
    grid->origin_y_ft = origin_y_ft;
    memset(grid->cells, 0, sizeof(grid->cells));
    return PRA_NAV_ERR_OK;
}

int32_t pra_nav_grid_set_cell(PraNavGrid *grid, int32_t x, int32_t y, uint8_t flags) {
    if (!grid) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    if (!nav_in_bounds(grid, x, y)) {
        return PRA_NAV_ERR_OUT_OF_BOUNDS;
    }
    grid->cells[nav_idx(grid, x, y)] = flags;
    return PRA_NAV_ERR_OK;
}

uint8_t pra_nav_grid_get_cell(const PraNavGrid *grid, int32_t x, int32_t y) {
    if (!grid || !nav_in_bounds(grid, x, y)) {
        return PRA_NAV_CELL_BLOCKED;
    }
    return grid->cells[nav_idx(grid, x, y)];
}

int32_t pra_nav_grid_set_rect(PraNavGrid *grid,
                              int32_t x0, int32_t y0,
                              int32_t x1, int32_t y1,
                              uint8_t flags) {
    if (!grid) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    if (x0 > x1) {
        int32_t t = x0; x0 = x1; x1 = t;
    }
    if (y0 > y1) {
        int32_t t = y0; y0 = y1; y1 = t;
    }
    for (int32_t y = y0; y <= y1; ++y) {
        for (int32_t x = x0; x <= x1; ++x) {
            if (nav_in_bounds(grid, x, y)) {
                grid->cells[nav_idx(grid, x, y)] = flags;
            }
        }
    }
    return PRA_NAV_ERR_OK;
}

int32_t pra_nav_world_to_cell(const PraNavGrid *grid,
                              double wx, double wy,
                              PraNavCoord *out_coord) {
    if (!grid || !out_coord || !(grid->cell_size_ft > PRA_NAV_EPS)) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    int32_t cx = (int32_t)floor((wx - grid->origin_x_ft) / grid->cell_size_ft);
    int32_t cy = (int32_t)floor((wy - grid->origin_y_ft) / grid->cell_size_ft);
    out_coord->x = cx;
    out_coord->y = cy;
    return nav_in_bounds(grid, cx, cy) ? PRA_NAV_ERR_OK : PRA_NAV_ERR_OUT_OF_BOUNDS;
}

int32_t pra_nav_cell_to_world(const PraNavGrid *grid,
                              int32_t cx, int32_t cy,
                              PraNavPoint2D *out_world) {
    if (!grid || !out_world) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    if (!nav_in_bounds(grid, cx, cy)) {
        return PRA_NAV_ERR_OUT_OF_BOUNDS;
    }
    out_world->x = grid->origin_x_ft + ((double)cx + 0.5) * grid->cell_size_ft;
    out_world->y = grid->origin_y_ft + ((double)cy + 0.5) * grid->cell_size_ft;
    return PRA_NAV_ERR_OK;
}

double pra_nav_octile_heuristic(int32_t x0, int32_t y0, int32_t x1, int32_t y1) {
    int32_t dx = x1 - x0;
    int32_t dy = y1 - y0;
    if (dx < 0) dx = -dx;
    if (dy < 0) dy = -dy;
    int32_t mn = dx < dy ? dx : dy;
    int32_t mx = dx > dy ? dx : dy;
    return (double)(mx - mn) + PRA_NAV_SQRT2 * (double)mn;
}

static void heap_swap(PraNavWorkspace *ws, int32_t a, int32_t b) {
    int32_t na = ws->heap_nodes[a];
    int32_t nb = ws->heap_nodes[b];
    ws->heap_nodes[a] = nb;
    ws->heap_nodes[b] = na;
    ws->heap_pos[nb] = a;
    ws->heap_pos[na] = b;
}

static int32_t heap_less(const PraNavWorkspace *ws, int32_t a, int32_t b) {
    int32_t na = ws->heap_nodes[a];
    int32_t nb = ws->heap_nodes[b];
    if (ws->f_score[na] != ws->f_score[nb]) {
        return ws->f_score[na] < ws->f_score[nb];
    }
    if (ws->g_score[na] != ws->g_score[nb]) {
        return ws->g_score[na] > ws->g_score[nb];
    }
    return na < nb;
}

static void heap_sift_up(PraNavWorkspace *ws, int32_t idx) {
    while (idx > 0) {
        int32_t parent = (idx - 1) / 2;
        if (heap_less(ws, idx, parent)) {
            heap_swap(ws, idx, parent);
            idx = parent;
        } else {
            break;
        }
    }
}

static void heap_sift_down(PraNavWorkspace *ws, int32_t idx) {
    for (;;) {
        int32_t left = idx * 2 + 1;
        int32_t right = left + 1;
        int32_t smallest = idx;
        if (left < ws->heap_size && heap_less(ws, left, smallest)) {
            smallest = left;
        }
        if (right < ws->heap_size && heap_less(ws, right, smallest)) {
            smallest = right;
        }
        if (smallest != idx) {
            heap_swap(ws, idx, smallest);
            idx = smallest;
        } else {
            break;
        }
    }
}

static void heap_push_or_update(PraNavWorkspace *ws, int32_t node) {
    int32_t pos = ws->heap_pos[node];
    if (pos >= 0) {
        heap_sift_up(ws, pos);
    } else {
        int32_t tail = ws->heap_size++;
        ws->heap_nodes[tail] = node;
        ws->heap_pos[node] = tail;
        heap_sift_up(ws, tail);
    }
}

static int32_t heap_pop(PraNavWorkspace *ws) {
    int32_t top = ws->heap_nodes[0];
    ws->heap_pos[top] = -1;
    ws->heap_size--;
    if (ws->heap_size > 0) {
        int32_t last = ws->heap_nodes[ws->heap_size];
        ws->heap_nodes[0] = last;
        ws->heap_pos[last] = 0;
        heap_sift_down(ws, 0);
    }
    return top;
}

int32_t pra_nav_has_line_of_sight(const PraNavGrid *grid,
                                  int32_t x0, int32_t y0,
                                  int32_t x1, int32_t y1) {
    if (!grid || !nav_in_bounds(grid, x0, y0) || !nav_in_bounds(grid, x1, y1)) {
        return 0;
    }
    if (pra_nav_grid_get_cell(grid, x0, y0) == PRA_NAV_CELL_BLOCKED ||
        pra_nav_grid_get_cell(grid, x1, y1) == PRA_NAV_CELL_BLOCKED) {
        return 0;
    }
    int32_t dx = x1 - x0;
    int32_t dy = y1 - y0;
    int32_t sx = (dx >= 0) ? 1 : -1;
    int32_t sy = (dy >= 0) ? 1 : -1;
    int32_t adx = dx >= 0 ? dx : -dx;
    int32_t ady = dy >= 0 ? dy : -dy;
    int32_t x = x0;
    int32_t y = y0;

    if (adx >= ady) {
        int32_t err = adx;
        int32_t prev_err = adx;
        int32_t ddx = adx * 2;
        int32_t ddy = ady * 2;
        for (int32_t i = 0; i < adx; ++i) {
            x += sx;
            err += ddy;
            if (err > ddx) {
                y += sy;
                err -= ddx;
                if (err + prev_err < ddx) {
                    if (pra_nav_grid_get_cell(grid, x, y - sy) == PRA_NAV_CELL_BLOCKED) return 0;
                } else if (err + prev_err > ddx) {
                    if (pra_nav_grid_get_cell(grid, x - sx, y) == PRA_NAV_CELL_BLOCKED) return 0;
                } else {
                    if (pra_nav_grid_get_cell(grid, x, y - sy) == PRA_NAV_CELL_BLOCKED ||
                        pra_nav_grid_get_cell(grid, x - sx, y) == PRA_NAV_CELL_BLOCKED) return 0;
                }
            }
            if (pra_nav_grid_get_cell(grid, x, y) == PRA_NAV_CELL_BLOCKED) return 0;
            prev_err = err;
        }
    } else {
        int32_t err = ady;
        int32_t prev_err = ady;
        int32_t ddx = adx * 2;
        int32_t ddy = ady * 2;
        for (int32_t i = 0; i < ady; ++i) {
            y += sy;
            err += ddx;
            if (err > ddy) {
                x += sx;
                err -= ddy;
                if (err + prev_err < ddy) {
                    if (pra_nav_grid_get_cell(grid, x - sx, y) == PRA_NAV_CELL_BLOCKED) return 0;
                } else if (err + prev_err > ddy) {
                    if (pra_nav_grid_get_cell(grid, x, y - sy) == PRA_NAV_CELL_BLOCKED) return 0;
                } else {
                    if (pra_nav_grid_get_cell(grid, x - sx, y) == PRA_NAV_CELL_BLOCKED ||
                        pra_nav_grid_get_cell(grid, x, y - sy) == PRA_NAV_CELL_BLOCKED) return 0;
                }
            }
            if (pra_nav_grid_get_cell(grid, x, y) == PRA_NAV_CELL_BLOCKED) return 0;
            prev_err = err;
        }
    }
    return 1;
}

int32_t pra_nav_astar_find(const PraNavGrid *grid,
                           PraNavWorkspace *ws,
                           PraNavCoord start,
                           PraNavCoord goal,
                           double heuristic_weight,
                           PraNavPathResult *out_path) {
    if (!grid || !ws || !out_path) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    memset(out_path, 0, sizeof(*out_path));
    if (!nav_in_bounds(grid, start.x, start.y) || !nav_in_bounds(grid, goal.x, goal.y)) {
        out_path->status = PRA_NAV_ERR_OUT_OF_BOUNDS;
        return PRA_NAV_ERR_OUT_OF_BOUNDS;
    }
    if (pra_nav_grid_get_cell(grid, start.x, start.y) == PRA_NAV_CELL_BLOCKED) {
        out_path->status = PRA_NAV_ERR_START_BLOCKED;
        return PRA_NAV_ERR_START_BLOCKED;
    }
    if (pra_nav_grid_get_cell(grid, goal.x, goal.y) == PRA_NAV_CELL_BLOCKED) {
        out_path->status = PRA_NAV_ERR_GOAL_BLOCKED;
        return PRA_NAV_ERR_GOAL_BLOCKED;
    }
    if (heuristic_weight < 0.0) {
        heuristic_weight = 1.0;
    }

    int32_t total = grid->width * grid->height;
    for (int32_t i = 0; i < total; ++i) {
        ws->g_score[i] = PRA_NAV_INF;
        ws->f_score[i] = PRA_NAV_INF;
        ws->came_from[i] = PRA_NAV_INVALID_NODE;
        ws->state[i] = 0u;
        ws->heap_pos[i] = -1;
    }
    ws->heap_size = 0;

    int32_t start_idx = nav_idx(grid, start.x, start.y);
    int32_t goal_idx = nav_idx(grid, goal.x, goal.y);
    ws->g_score[start_idx] = 0.0;
    ws->f_score[start_idx] = heuristic_weight * pra_nav_octile_heuristic(start.x, start.y, goal.x, goal.y);
    ws->state[start_idx] = 1u;
    heap_push_or_update(ws, start_idx);

    static const int32_t DX[8] = { 1, -1, 0,  0,  1,  1, -1, -1 };
    static const int32_t DY[8] = { 0,  0, 1, -1,  1, -1,  1, -1 };
    static const double  DC[8] = {
        1.0, 1.0, 1.0, 1.0,
        PRA_NAV_SQRT2, PRA_NAV_SQRT2, PRA_NAV_SQRT2, PRA_NAV_SQRT2
    };

    int32_t expanded = 0;
    int32_t found = 0;

    while (ws->heap_size > 0) {
        int32_t cur = heap_pop(ws);
        ws->state[cur] = 2u;
        expanded++;

        if (cur == goal_idx) {
            found = 1;
            break;
        }

        int32_t cx = cur % grid->width;
        int32_t cy = cur / grid->width;

        for (int32_t dir = 0; dir < 8; ++dir) {
            int32_t nx = cx + DX[dir];
            int32_t ny = cy + DY[dir];
            if (!nav_in_bounds(grid, nx, ny)) {
                continue;
            }
            uint8_t cell_flag = pra_nav_grid_get_cell(grid, nx, ny);
            if (cell_flag == PRA_NAV_CELL_BLOCKED) {
                continue;
            }
            /* Prevent corner cutting on diagonal moves */
            if (dir >= 4) {
                if (pra_nav_grid_get_cell(grid, cx + DX[dir], cy) == PRA_NAV_CELL_BLOCKED ||
                    pra_nav_grid_get_cell(grid, cx, cy + DY[dir]) == PRA_NAV_CELL_BLOCKED) {
                    continue;
                }
            }
            int32_t nidx = nav_idx(grid, nx, ny);
            if (ws->state[nidx] == 2u) {
                continue;
            }
            double step_cost = DC[dir] * nav_cell_traversal_cost(cell_flag);
            double tentative_g = ws->g_score[cur] + step_cost;
            if (tentative_g + PRA_NAV_EPS < ws->g_score[nidx]) {
                ws->came_from[nidx] = cur;
                ws->g_score[nidx] = tentative_g;
                ws->f_score[nidx] = tentative_g + heuristic_weight * pra_nav_octile_heuristic(nx, ny, goal.x, goal.y);
                ws->state[nidx] = 1u;
                heap_push_or_update(ws, nidx);
            }
        }
    }

    out_path->nodes_expanded = expanded;
    if (!found) {
        out_path->status = PRA_NAV_ERR_NO_PATH;
        return PRA_NAV_ERR_NO_PATH;
    }

    PraNavCoord rev[PRA_NAV_MAX_PATH];
    int32_t count = 0;
    int32_t trace = goal_idx;
    while (trace != PRA_NAV_INVALID_NODE && count < PRA_NAV_MAX_PATH) {
        rev[count].x = trace % grid->width;
        rev[count].y = trace / grid->width;
        count++;
        if (trace == start_idx) {
            break;
        }
        trace = ws->came_from[trace];
    }

    for (int32_t i = 0; i < count; ++i) {
        out_path->coords[i] = rev[count - 1 - i];
    }
    out_path->length = count;
    out_path->total_cost = ws->g_score[goal_idx];
    out_path->status = PRA_NAV_ERR_OK;
    return PRA_NAV_ERR_OK;
}

int32_t pra_nav_smooth_path(const PraNavGrid *grid,
                            const PraNavPathResult *raw_path,
                            PraNavPathResult *out_smoothed) {
    if (!grid || !raw_path || !out_smoothed) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    memset(out_smoothed, 0, sizeof(*out_smoothed));
    if (raw_path->status != PRA_NAV_ERR_OK || raw_path->length <= 0) {
        out_smoothed->status = PRA_NAV_ERR_NO_PATH;
        return PRA_NAV_ERR_NO_PATH;
    }
    if (raw_path->length <= 2) {
        *out_smoothed = *raw_path;
        return PRA_NAV_ERR_OK;
    }

    int32_t anchor = 0;
    out_smoothed->coords[0] = raw_path->coords[0];
    int32_t out_len = 1;

    while (anchor < raw_path->length - 1 && out_len < PRA_NAV_MAX_PATH) {
        int32_t furthest = anchor + 1;
        for (int32_t probe = raw_path->length - 1; probe > anchor + 1; --probe) {
            if (pra_nav_has_line_of_sight(grid,
                                          raw_path->coords[anchor].x,
                                          raw_path->coords[anchor].y,
                                          raw_path->coords[probe].x,
                                          raw_path->coords[probe].y)) {
                furthest = probe;
                break;
            }
        }
        out_smoothed->coords[out_len++] = raw_path->coords[furthest];
        anchor = furthest;
    }

    out_smoothed->length = out_len;
    out_smoothed->nodes_expanded = raw_path->nodes_expanded;
    out_smoothed->total_cost = pra_nav_path_length_ft(grid, out_smoothed) / grid->cell_size_ft;
    out_smoothed->status = PRA_NAV_ERR_OK;
    return PRA_NAV_ERR_OK;
}

double pra_nav_path_length_ft(const PraNavGrid *grid,
                              const PraNavPathResult *path) {
    if (!grid || !path || path->length < 2) {
        return 0.0;
    }
    double total = 0.0;
    for (int32_t i = 1; i < path->length; ++i) {
        double dx = (double)(path->coords[i].x - path->coords[i - 1].x) * grid->cell_size_ft;
        double dy = (double)(path->coords[i].y - path->coords[i - 1].y) * grid->cell_size_ft;
        total += hypot(dx, dy);
    }
    return total;
}

static void clamp_vector(double *vx, double *vy, double max_mag) {
    double mag = hypot(*vx, *vy);
    if (mag > max_mag && mag > PRA_NAV_EPS) {
        double s = max_mag / mag;
        *vx *= s;
        *vy *= s;
    }
}

int32_t pra_nav_steer_seek(const PraNavAgent *agent,
                           double target_x,
                           double target_y,
                           PraNavSteeringOutput *out_steer) {
    if (!agent || !out_steer) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    memset(out_steer, 0, sizeof(*out_steer));
    double dx = target_x - agent->x;
    double dy = target_y - agent->y;
    double dist = hypot(dx, dy);
    out_steer->distance_to_target_ft = dist;
    if (dist <= PRA_NAV_EPS) {
        out_steer->arrived = 1;
        return PRA_NAV_ERR_OK;
    }
    double dvx = (dx / dist) * agent->max_speed_fps;
    double dvy = (dy / dist) * agent->max_speed_fps;
    double fx = dvx - agent->vx;
    double fy = dvy - agent->vy;
    clamp_vector(&fx, &fy, agent->max_force_fps2);
    double inv_m = (agent->mass > PRA_NAV_EPS) ? (1.0 / agent->mass) : 1.0;
    out_steer->desired_vx = dvx;
    out_steer->desired_vy = dvy;
    out_steer->ax = fx * inv_m;
    out_steer->ay = fy * inv_m;
    return PRA_NAV_ERR_OK;
}

int32_t pra_nav_steer_arrive(const PraNavAgent *agent,
                             double target_x,
                             double target_y,
                             PraNavSteeringOutput *out_steer) {
    if (!agent || !out_steer) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    memset(out_steer, 0, sizeof(*out_steer));
    double dx = target_x - agent->x;
    double dy = target_y - agent->y;
    double dist = hypot(dx, dy);
    out_steer->distance_to_target_ft = dist;

    if (dist <= agent->stop_radius_ft || dist <= PRA_NAV_EPS) {
        out_steer->arrived = 1;
        double fx = -agent->vx;
        double fy = -agent->vy;
        clamp_vector(&fx, &fy, agent->max_force_fps2);
        double inv_m = (agent->mass > PRA_NAV_EPS) ? (1.0 / agent->mass) : 1.0;
        out_steer->ax = fx * inv_m;
        out_steer->ay = fy * inv_m;
        return PRA_NAV_ERR_OK;
    }

    double speed = agent->max_speed_fps;
    if (agent->arrival_radius_ft > agent->stop_radius_ft && dist < agent->arrival_radius_ft) {
        double t = (dist - agent->stop_radius_ft) / (agent->arrival_radius_ft - agent->stop_radius_ft);
        speed *= t;
    }

    double dvx = (dx / dist) * speed;
    double dvy = (dy / dist) * speed;
    double fx = dvx - agent->vx;
    double fy = dvy - agent->vy;
    clamp_vector(&fx, &fy, agent->max_force_fps2);
    double inv_m = (agent->mass > PRA_NAV_EPS) ? (1.0 / agent->mass) : 1.0;
    out_steer->desired_vx = dvx;
    out_steer->desired_vy = dvy;
    out_steer->ax = fx * inv_m;
    out_steer->ay = fy * inv_m;
    return PRA_NAV_ERR_OK;
}

int32_t pra_nav_steer_flee(const PraNavAgent *agent,
                           double threat_x,
                           double threat_y,
                           double panic_radius_ft,
                           PraNavSteeringOutput *out_steer) {
    if (!agent || !out_steer) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    memset(out_steer, 0, sizeof(*out_steer));
    double dx = agent->x - threat_x;
    double dy = agent->y - threat_y;
    double dist = hypot(dx, dy);
    out_steer->distance_to_target_ft = dist;
    if (dist >= panic_radius_ft) {
        return PRA_NAV_ERR_OK;
    }
    if (dist <= PRA_NAV_EPS) {
        dx = 1.0;
        dy = 0.0;
        dist = 1.0;
    }
    double dvx = (dx / dist) * agent->max_speed_fps;
    double dvy = (dy / dist) * agent->max_speed_fps;
    double fx = dvx - agent->vx;
    double fy = dvy - agent->vy;
    clamp_vector(&fx, &fy, agent->max_force_fps2);
    double inv_m = (agent->mass > PRA_NAV_EPS) ? (1.0 / agent->mass) : 1.0;
    out_steer->desired_vx = dvx;
    out_steer->desired_vy = dvy;
    out_steer->ax = fx * inv_m;
    out_steer->ay = fy * inv_m;
    return PRA_NAV_ERR_OK;
}

int32_t pra_nav_steer_avoid_circle(const PraNavAgent *agent,
                                   double obs_x,
                                   double obs_y,
                                   double obs_radius_ft,
                                   double lookahead_ft,
                                   PraNavSteeringOutput *out_steer) {
    if (!agent || !out_steer) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    memset(out_steer, 0, sizeof(*out_steer));
    double speed = hypot(agent->vx, agent->vy);
    if (speed <= PRA_NAV_EPS || lookahead_ft <= PRA_NAV_EPS) {
        return PRA_NAV_ERR_OK;
    }
    double hx = agent->vx / speed;
    double hy = agent->vy / speed;
    double tox = obs_x - agent->x;
    double toy = obs_y - agent->y;
    double proj = tox * hx + toy * hy;
    if (proj < 0.0 || proj > lookahead_ft + obs_radius_ft) {
        return PRA_NAV_ERR_OK;
    }
    double closest_x = agent->x + hx * proj;
    double closest_y = agent->y + hy * proj;
    double perp_x = closest_x - obs_x;
    double perp_y = closest_y - obs_y;
    double perp_dist = hypot(perp_x, perp_y);
    out_steer->distance_to_target_ft = perp_dist;
    if (perp_dist >= obs_radius_ft) {
        return PRA_NAV_ERR_OK;
    }
    if (perp_dist <= PRA_NAV_EPS) {
        perp_x = -hy;
        perp_y = hx;
        perp_dist = 1.0;
    }
    double urgency = 1.0 + (lookahead_ft - proj) / lookahead_ft;
    double fx = (perp_x / perp_dist) * agent->max_force_fps2 * urgency;
    double fy = (perp_y / perp_dist) * agent->max_force_fps2 * urgency;
    clamp_vector(&fx, &fy, agent->max_force_fps2);
    double inv_m = (agent->mass > PRA_NAV_EPS) ? (1.0 / agent->mass) : 1.0;
    out_steer->ax = fx * inv_m;
    out_steer->ay = fy * inv_m;
    return PRA_NAV_ERR_OK;
}

int32_t pra_nav_agent_integrate(PraNavAgent *agent,
                                double ax,
                                double ay,
                                double dt_sec) {
    if (!agent || !(dt_sec >= 0.0)) {
        return PRA_NAV_ERR_INVALID_ARG;
    }
    agent->vx += ax * dt_sec;
    agent->vy += ay * dt_sec;
    clamp_vector(&agent->vx, &agent->vy, agent->max_speed_fps);
    agent->x += agent->vx * dt_sec;
    agent->y += agent->vy * dt_sec;
    return PRA_NAV_ERR_OK;
}

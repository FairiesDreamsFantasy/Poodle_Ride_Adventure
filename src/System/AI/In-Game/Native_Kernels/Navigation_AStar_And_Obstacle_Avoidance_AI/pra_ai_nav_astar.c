/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Navigation A* & Obstacle Avoidance AI (C11)
 * Deterministic 8-way octile A* pathfinder, binary min-heap open set,
 * diagonal corner-cutting guard, Bresenham LOS check, Cedella continuous
 * joystick steering, discrete 45-degree arrow stepping, and Manor clearances.
 */
#include "pra_ai_nav_astar.h"
#include <math.h>
#include <string.h>

#define PRA_NAV_SQRT2 1.41421356237309504880
#define PRA_NAV_PI    3.14159265358979323846

typedef struct {
    uint32_t idx;
    double   f_score;
} pra_nav_heap_item_t;

static void pra_nav_heap_push(pra_nav_heap_item_t *heap, size_t *size, uint32_t idx, double f_score) {
    size_t i = (*size)++;
    heap[i].idx = idx;
    heap[i].f_score = f_score;
    while (i > 0u) {
        size_t parent = (i - 1u) / 2u;
        if (heap[parent].f_score <= heap[i].f_score) {
            break;
        }
        pra_nav_heap_item_t tmp = heap[parent];
        heap[parent] = heap[i];
        heap[i] = tmp;
        i = parent;
    }
}

static pra_nav_heap_item_t pra_nav_heap_pop(pra_nav_heap_item_t *heap, size_t *size) {
    pra_nav_heap_item_t top = heap[0];
    *size -= 1u;
    if (*size == 0u) {
        return top;
    }
    heap[0] = heap[*size];
    size_t i = 0u;
    for (;;) {
        size_t left = 2u * i + 1u;
        size_t right = left + 1u;
        size_t smallest = i;
        if (left < *size && heap[left].f_score < heap[smallest].f_score) {
            smallest = left;
        }
        if (right < *size && heap[right].f_score < heap[smallest].f_score) {
            smallest = right;
        }
        if (smallest == i) {
            break;
        }
        pra_nav_heap_item_t tmp = heap[i];
        heap[i] = heap[smallest];
        heap[smallest] = tmp;
        i = smallest;
    }
    return top;
}

void pra_ai_nav_grid_init(pra_ai_nav_grid_t *grid, uint32_t width, uint32_t height) {
    if (!grid) {
        return;
    }
    grid->width = (width > PRA_AI_NAV_MAX_GRID_DIM) ? PRA_AI_NAV_MAX_GRID_DIM : width;
    grid->height = (height > PRA_AI_NAV_MAX_GRID_DIM) ? PRA_AI_NAV_MAX_GRID_DIM : height;
    memset(grid->blocked, 0, sizeof(grid->blocked));
}

void pra_ai_nav_grid_set_blocked(pra_ai_nav_grid_t *grid, int32_t x, int32_t y, uint8_t is_blocked) {
    if (!grid || x < 0 || y < 0 || (uint32_t)x >= grid->width || (uint32_t)y >= grid->height) {
        return;
    }
    grid->blocked[(uint32_t)y * grid->width + (uint32_t)x] = is_blocked ? 1u : 0u;
}

int32_t pra_ai_nav_grid_is_walkable(const pra_ai_nav_grid_t *grid, int32_t x, int32_t y) {
    if (!grid || x < 0 || y < 0 || (uint32_t)x >= grid->width || (uint32_t)y >= grid->height) {
        return 0;
    }
    return grid->blocked[(uint32_t)y * grid->width + (uint32_t)x] == 0u ? 1 : 0;
}

double pra_ai_nav_octile_heuristic(int32_t x0, int32_t y0, int32_t x1, int32_t y1) {
    double dx = fabs((double)(x1 - x0));
    double dy = fabs((double)(y1 - y0));
    double hi = (dx > dy) ? dx : dy;
    double lo = (dx < dy) ? dx : dy;
    return hi + (PRA_NAV_SQRT2 - 1.0) * lo;
}

int32_t pra_ai_nav_has_line_of_sight(
    const pra_ai_nav_grid_t *grid,
    int32_t x0, int32_t y0,
    int32_t x1, int32_t y1
) {
    if (!grid) {
        return 0;
    }
    int32_t dx = (x1 > x0) ? (x1 - x0) : (x0 - x1);
    int32_t dy = (y1 > y0) ? (y1 - y0) : (y0 - y1);
    int32_t sx = (x0 < x1) ? 1 : -1;
    int32_t sy = (y0 < y1) ? 1 : -1;
    int32_t err = dx - dy;

    for (;;) {
        if (!pra_ai_nav_grid_is_walkable(grid, x0, y0)) {
            return 0;
        }
        if (x0 == x1 && y0 == y1) {
            return 1;
        }
        int32_t e2 = 2 * err;
        int32_t step_x = (e2 > -dy) ? 1 : 0;
        int32_t step_y = (e2 < dx) ? 1 : 0;
        if (step_x && step_y) {
            if (!pra_ai_nav_grid_is_walkable(grid, x0 + sx, y0) ||
                !pra_ai_nav_grid_is_walkable(grid, x0, y0 + sy)) {
                return 0;
            }
        }
        if (step_x) {
            err -= dy;
            x0 += sx;
        }
        if (step_y) {
            err += dx;
            y0 += sy;
        }
    }
}

pra_ai_nav_path_result_t pra_ai_nav_find_path_astar(
    const pra_ai_nav_grid_t *grid,
    pra_ai_nav_point_t       start,
    pra_ai_nav_point_t       goal
) {
    pra_ai_nav_path_result_t res;
    memset(&res, 0, sizeof(res));
    if (!grid || grid->width == 0u || grid->height == 0u) {
        return res;
    }
    if (!pra_ai_nav_grid_is_walkable(grid, start.x, start.y) ||
        !pra_ai_nav_grid_is_walkable(grid, goal.x, goal.y)) {
        return res;
    }

    const uint32_t total_cells = grid->width * grid->height;
    const uint32_t start_idx = (uint32_t)start.y * grid->width + (uint32_t)start.x;
    const uint32_t goal_idx = (uint32_t)goal.y * grid->width + (uint32_t)goal.x;

    double g_score[PRA_AI_NAV_MAX_CELLS];
    int32_t came_from[PRA_AI_NAV_MAX_CELLS];
    uint8_t closed[PRA_AI_NAV_MAX_CELLS];
    pra_nav_heap_item_t open_heap[PRA_AI_NAV_MAX_CELLS * 4u];
    size_t heap_size = 0u;

    for (uint32_t i = 0; i < total_cells; ++i) {
        g_score[i] = 1e18;
        came_from[i] = -1;
        closed[i] = 0u;
    }
    g_score[start_idx] = 0.0;
    pra_nav_heap_push(
        open_heap, &heap_size, start_idx,
        pra_ai_nav_octile_heuristic(start.x, start.y, goal.x, goal.y)
    );

    static const int32_t dirs[8][2] = {
        { 1,  0}, {-1,  0}, { 0,  1}, { 0, -1},
        { 1,  1}, { 1, -1}, {-1,  1}, {-1, -1}
    };

    while (heap_size > 0u) {
        pra_nav_heap_item_t current = pra_nav_heap_pop(open_heap, &heap_size);
        uint32_t c_idx = current.idx;
        if (closed[c_idx]) {
            continue;
        }
        closed[c_idx] = 1u;
        res.expanded_nodes += 1u;

        if (c_idx == goal_idx) {
            res.found = 1;
            res.total_cost = g_score[goal_idx];
            pra_ai_nav_point_t rev[PRA_AI_NAV_MAX_PATH_NODES];
            size_t len = 0u;
            int32_t cur = (int32_t)goal_idx;
            while (cur >= 0 && len < PRA_AI_NAV_MAX_PATH_NODES) {
                rev[len].x = (int32_t)((uint32_t)cur % grid->width);
                rev[len].y = (int32_t)((uint32_t)cur / grid->width);
                ++len;
                if ((uint32_t)cur == start_idx) {
                    break;
                }
                cur = came_from[cur];
            }
            res.path_len = len;
            for (size_t i = 0; i < len; ++i) {
                res.path[i] = rev[len - 1u - i];
            }
            return res;
        }

        int32_t cx = (int32_t)(c_idx % grid->width);
        int32_t cy = (int32_t)(c_idx / grid->width);

        for (size_t d = 0; d < 8u; ++d) {
            int32_t nx = cx + dirs[d][0];
            int32_t ny = cy + dirs[d][1];
            if (!pra_ai_nav_grid_is_walkable(grid, nx, ny)) {
                continue;
            }
            /* Prevent corner cutting across diagonal blocked tiles */
            if (dirs[d][0] != 0 && dirs[d][1] != 0) {
                if (!pra_ai_nav_grid_is_walkable(grid, cx + dirs[d][0], cy) ||
                    !pra_ai_nav_grid_is_walkable(grid, cx, cy + dirs[d][1])) {
                    continue;
                }
            }
            uint32_t n_idx = (uint32_t)ny * grid->width + (uint32_t)nx;
            if (closed[n_idx]) {
                continue;
            }
            double step_cost = (dirs[d][0] != 0 && dirs[d][1] != 0) ? PRA_NAV_SQRT2 : 1.0;
            double tentative_g = g_score[c_idx] + step_cost;
            if (tentative_g < g_score[n_idx]) {
                came_from[n_idx] = (int32_t)c_idx;
                g_score[n_idx] = tentative_g;
                double f = tentative_g + pra_ai_nav_octile_heuristic(nx, ny, goal.x, goal.y);
                if (heap_size < PRA_AI_NAV_MAX_CELLS * 4u) {
                    pra_nav_heap_push(open_heap, &heap_size, n_idx, f);
                }
            }
        }
    }
    return res;
}

double pra_ai_nav_normalize_deg(double deg) {
    double r = fmod(deg, 360.0);
    if (r < 0.0) {
        r += 360.0;
    }
    return r;
}

int32_t pra_ai_nav_heading_sector(double deg) {
    double norm = pra_ai_nav_normalize_deg(deg);
    int32_t sector = (int32_t)floor((norm + 22.5) / PRA_AI_NAV_SECTOR_STEP_DEG) % 8;
    return sector;
}

pra_ai_nav_steering_state_t pra_ai_nav_step_cedella_joystick(
    double  current_heading_deg,
    int32_t rotate_dir,
    double  forward_input,
    double  speed_ft_s,
    double  dt_sec
) {
    pra_ai_nav_steering_state_t st;
    double prev_norm = pra_ai_nav_normalize_deg(current_heading_deg);
    int32_t prev_sector = pra_ai_nav_heading_sector(prev_norm);
    double clamped_dt = (dt_sec > 0.0) ? dt_sec : 0.0;
    int32_t dir = (rotate_dir > 0) ? 1 : ((rotate_dir < 0) ? -1 : 0);
    double next_heading = pra_ai_nav_normalize_deg(prev_norm + (double)dir * PRA_AI_NAV_CEDELLA_DEG_PER_S * clamped_dt);
    int32_t next_sector = pra_ai_nav_heading_sector(next_heading);

    double rad = next_heading * (PRA_NAV_PI / 180.0);
    double clamped_fwd = (forward_input > 1.0) ? 1.0 : ((forward_input < -1.0) ? -1.0 : forward_input);
    st.heading_deg = next_heading;
    st.sector_index = next_sector;
    st.announce_sector_change = (next_sector != prev_sector) ? 1 : 0;
    st.vel_x = sin(rad) * clamped_fwd * speed_ft_s;
    st.vel_y = -cos(rad) * clamped_fwd * speed_ft_s;
    return st;
}

pra_ai_nav_steering_state_t pra_ai_nav_step_discrete_arrow(
    double  current_heading_deg,
    int32_t turn_steps,
    double  step_units
) {
    pra_ai_nav_steering_state_t st;
    int32_t prev_sector = pra_ai_nav_heading_sector(current_heading_deg);
    double snapped = pra_ai_nav_normalize_deg(
        ((double)prev_sector + (double)turn_steps) * PRA_AI_NAV_SECTOR_STEP_DEG
    );
    int32_t next_sector = pra_ai_nav_heading_sector(snapped);
    double rad = snapped * (PRA_NAV_PI / 180.0);

    st.heading_deg = snapped;
    st.sector_index = next_sector;
    st.announce_sector_change = (next_sector != prev_sector) ? 1 : 0;
    st.vel_x = sin(rad) * step_units;
    st.vel_y = -cos(rad) * step_units;
    return st;
}

int32_t pra_ai_nav_verify_tea_room_clearance(
    const pra_ai_nav_obstacle_t *tables,
    size_t                       table_count,
    double                       doorway_threshold_ft,
    double                       corridor_y
) {
    /* Tea Room doorway threshold MUST sit cleanly in [30.0, 40.0] feet */
    if (doorway_threshold_ft < 30.0 || doorway_threshold_ft > 40.0) {
        return 0;
    }
    if (!tables && table_count > 0u) {
        return 0;
    }
    /* Ensure no Tea Room table encroaches upon the Y=200 primary travel corridor */
    for (size_t i = 0; i < table_count; ++i) {
        double dist_y = fabs(tables[i].center_y - corridor_y);
        if (dist_y < tables[i].radius_ft + 4.0) {
            return 0;
        }
    }
    return 1;
}

int32_t pra_ai_nav_point_on_sky_ramp(double rel_x_ft, double ramp_width_ft) {
    if (fabs(ramp_width_ft - PRA_AI_NAV_SKY_RAMP_WIDTH_FT) > 1e-6) {
        return 0;
    }
    return (fabs(rel_x_ft) <= 0.5 * ramp_width_ft) ? 1 : 0;
}

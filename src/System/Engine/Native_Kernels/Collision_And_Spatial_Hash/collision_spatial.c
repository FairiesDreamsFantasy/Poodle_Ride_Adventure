/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Collision, CCD & 16-ft Spatial Hash Kernel (C11)
 */
#include "collision_spatial.h"
#include <math.h>
#include <string.h>

static double clamp_d(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

static uint32_t hash_cell(int32_t gx, int32_t gy) {
    uint32_t h = (uint32_t)gx * 73856093u ^ (uint32_t)gy * 19349663u;
    return h & (PRA_SPATIAL_HASH_BUCKETS - 1u);
}

pra_contact_t pra_circle_vs_aabb(double cx, double cy, double radius, const pra_aabb_t *box) {
    pra_contact_t c;
    memset(&c, 0, sizeof(c));
    c.toi = 1.0;
    if (!box || radius <= 0.0 || !isfinite(cx) || !isfinite(cy)) return c;

    double closest_x = clamp_d(cx, box->min_x, box->max_x);
    double closest_y = clamp_d(cy, box->min_y, box->max_y);
    double dx = cx - closest_x;
    double dy = cy - closest_y;
    double dist_sq = dx * dx + dy * dy;

    if (dist_sq >= radius * radius) return c;

    c.hit = 1;
    c.toi = 0.0;
    if (dist_sq > 1e-12) {
        double dist = sqrt(dist_sq);
        c.nx = dx / dist;
        c.ny = dy / dist;
        c.penetration = radius - dist;
    } else {
        /* Circle center is inside AABB: push out along nearest face */
        double d_left = fabs(cx - box->min_x);
        double d_right = fabs(box->max_x - cx);
        double d_bot = fabs(cy - box->min_y);
        double d_top = fabs(box->max_y - cy);
        double min_d = d_left;
        c.nx = -1.0; c.ny = 0.0;
        if (d_right < min_d) { min_d = d_right; c.nx = 1.0; c.ny = 0.0; }
        if (d_bot < min_d) { min_d = d_bot; c.nx = 0.0; c.ny = -1.0; }
        if (d_top < min_d) { min_d = d_top; c.nx = 0.0; c.ny = 1.0; }
        c.penetration = radius + min_d;
    }
    c.mtv_x = c.nx * c.penetration;
    c.mtv_y = c.ny * c.penetration;
    return c;
}

pra_contact_t pra_circle_vs_obb(double cx, double cy, double radius, const pra_obb_t *obb) {
    pra_contact_t c;
    memset(&c, 0, sizeof(c));
    c.toi = 1.0;
    if (!obb || radius <= 0.0) return c;

    double cos_a = cos(-obb->angle_rad);
    double sin_a = sin(-obb->angle_rad);
    double rx = cx - obb->cx;
    double ry = cy - obb->cy;
    double lx = rx * cos_a - ry * sin_a;
    double ly = rx * sin_a + ry * cos_a;

    pra_aabb_t local_box;
    local_box.min_x = -obb->half_w;
    local_box.max_x = obb->half_w;
    local_box.min_y = -obb->half_h;
    local_box.max_y = obb->half_h;
    local_box.id = 0;
    local_box.flags = 0;

    pra_contact_t lc = pra_circle_vs_aabb(lx, ly, radius, &local_box);
    if (!lc.hit) return c;

    double wcos = cos(obb->angle_rad);
    double wsin = sin(obb->angle_rad);
    c.hit = 1;
    c.toi = 0.0;
    c.penetration = lc.penetration;
    c.nx = lc.nx * wcos - lc.ny * wsin;
    c.ny = lc.nx * wsin + lc.ny * wcos;
    c.mtv_x = c.nx * c.penetration;
    c.mtv_y = c.ny * c.penetration;
    return c;
}

static int ray_circle_toi(double px, double py, double vx, double vy,
                          double qx, double qy, double r, double *out_t) {
    double ox = px - qx;
    double oy = py - qy;
    double a = vx * vx + vy * vy;
    double b = 2.0 * (ox * vx + oy * vy);
    double c = ox * ox + oy * oy - r * r;
    if (c <= 0.0) { *out_t = 0.0; return 1; }
    if (a < 1e-12) return 0;
    double disc = b * b - 4.0 * a * c;
    if (disc < 0.0) return 0;
    double t = (-b - sqrt(disc)) / (2.0 * a);
    if (t >= 0.0 && t <= 1.0) { *out_t = t; return 1; }
    return 0;
}

pra_contact_t pra_swept_circle_vs_segment(double cx, double cy, double vx, double vy, double radius,
                                          double ax, double ay, double bx, double by) {
    pra_contact_t res;
    memset(&res, 0, sizeof(res));
    res.toi = 1.0;
    if (radius <= 0.0) return res;

    double sx = bx - ax;
    double sy = by - ay;
    double seg_len_sq = sx * sx + sy * sy;
    if (seg_len_sq < 1e-12) {
        double t = 1.0;
        if (ray_circle_toi(cx, cy, vx, vy, ax, ay, radius, &t)) {
            res.hit = 1;
            res.toi = t;
            double hx = cx + vx * t - ax;
            double hy = cy + vy * t - ay;
            double d = sqrt(hx * hx + hy * hy);
            if (d > 1e-9) { res.nx = hx / d; res.ny = hy / d; }
        }
        return res;
    }

    double seg_len = sqrt(seg_len_sq);
    double nx = -sy / seg_len;
    double ny = sx / seg_len;

    double d0 = (cx - ax) * nx + (cy - ay) * ny;
    if (d0 < 0.0) { nx = -nx; ny = -ny; d0 = -d0; }

    double vn = vx * nx + vy * ny;
    double best_t = 2.0;
    double best_nx = nx;
    double best_ny = ny;

    /* Check slab crossing against infinite line offset by radius */
    if (d0 <= radius) {
        double proj = ((cx - ax) * sx + (cy - ay) * sy) / seg_len_sq;
        if (proj >= 0.0 && proj <= 1.0) {
            best_t = 0.0;
            res.penetration = radius - d0;
        }
    } else if (vn < -1e-12) {
        double t = (radius - d0) / vn;
        if (t >= 0.0 && t <= 1.0) {
            double hx = cx + vx * t;
            double hy = cy + vy * t;
            double proj = ((hx - ax) * sx + (hy - ay) * sy) / seg_len_sq;
            if (proj >= 0.0 && proj <= 1.0) {
                best_t = t;
            }
        }
    }

    /* Check segment endpoint capsules */
    double te = 1.0;
    if (ray_circle_toi(cx, cy, vx, vy, ax, ay, radius, &te) && te < best_t) {
        best_t = te;
        double hx = cx + vx * te - ax;
        double hy = cy + vy * te - ay;
        double d = sqrt(hx * hx + hy * hy);
        if (d > 1e-9) { best_nx = hx / d; best_ny = hy / d; }
    }
    if (ray_circle_toi(cx, cy, vx, vy, bx, by, radius, &te) && te < best_t) {
        best_t = te;
        double hx = cx + vx * te - bx;
        double hy = cy + vy * te - by;
        double d = sqrt(hx * hx + hy * hy);
        if (d > 1e-9) { best_nx = hx / d; best_ny = hy / d; }
    }

    if (best_t <= 1.0) {
        res.hit = 1;
        res.toi = best_t;
        res.nx = best_nx;
        res.ny = best_ny;
        res.mtv_x = best_nx * res.penetration;
        res.mtv_y = best_ny * res.penetration;
    }
    return res;
}

void pra_spatial_hash_init(pra_spatial_hash_t *grid, double cell_size_ft) {
    if (!grid) return;
    memset(grid, 0, sizeof(*grid));
    grid->cell_size_ft = (isfinite(cell_size_ft) && cell_size_ft >= 2.0)
                       ? cell_size_ft : PRA_SPATIAL_CELL_SIZE_FT;
}

int pra_spatial_hash_insert(pra_spatial_hash_t *grid, const pra_aabb_t *box) {
    if (!grid || !box || grid->obstacle_count >= PRA_COLLISION_MAX_OBSTACLES) return -1;
    uint16_t idx = (uint16_t)grid->obstacle_count;
    grid->obstacles[grid->obstacle_count++] = *box;

    int32_t x0 = (int32_t)floor(box->min_x / grid->cell_size_ft);
    int32_t y0 = (int32_t)floor(box->min_y / grid->cell_size_ft);
    int32_t x1 = (int32_t)floor(box->max_x / grid->cell_size_ft);
    int32_t y1 = (int32_t)floor(box->max_y / grid->cell_size_ft);

    for (int32_t gy = y0; gy <= y1; ++gy) {
        for (int32_t gx = x0; gx <= x1; ++gx) {
            pra_spatial_bucket_t *b = &grid->buckets[hash_cell(gx, gy)];
            int exists = 0;
            for (uint16_t k = 0; k < b->count; ++k) {
                if (b->indices[k] == idx) { exists = 1; break; }
            }
            if (!exists && b->count < 32) {
                b->indices[b->count++] = idx;
            }
        }
    }
    return (int)idx;
}

size_t pra_spatial_hash_query(const pra_spatial_hash_t *grid, double min_x, double min_y,
                              double max_x, double max_y, uint16_t *out_indices, size_t max_out) {
    if (!grid || !out_indices || max_out == 0) return 0;
    uint8_t seen[PRA_COLLISION_MAX_OBSTACLES];
    memset(seen, 0, sizeof(seen));
    size_t found = 0;

    int32_t x0 = (int32_t)floor(min_x / grid->cell_size_ft);
    int32_t y0 = (int32_t)floor(min_y / grid->cell_size_ft);
    int32_t x1 = (int32_t)floor(max_x / grid->cell_size_ft);
    int32_t y1 = (int32_t)floor(max_y / grid->cell_size_ft);

    for (int32_t gy = y0; gy <= y1; ++gy) {
        for (int32_t gx = x0; gx <= x1; ++gx) {
            const pra_spatial_bucket_t *b = &grid->buckets[hash_cell(gx, gy)];
            for (uint16_t k = 0; k < b->count; ++k) {
                uint16_t idx = b->indices[k];
                if (idx < grid->obstacle_count && !seen[idx]) {
                    seen[idx] = 1;
                    const pra_aabb_t *o = &grid->obstacles[idx];
                    if (o->max_x >= min_x && o->min_x <= max_x &&
                        o->max_y >= min_y && o->min_y <= max_y) {
                        if (found < max_out) out_indices[found++] = idx;
                    }
                }
            }
        }
    }
    return found;
}

pra_vec2_t pra_resolve_wall_slide(const pra_spatial_hash_t *grid, double start_x, double start_y,
                                  double delta_x, double delta_y, double radius, int32_t max_iters) {
    pra_vec2_t pos = { start_x + delta_x, start_y + delta_y };
    if (!grid || radius <= 0.0) return pos;
    int32_t iters = (max_iters < 1) ? 1 : ((max_iters > 8) ? 8 : max_iters);

    uint16_t candidates[64];
    for (int32_t it = 0; it < iters; ++it) {
        size_t n = pra_spatial_hash_query(grid, pos.x - radius - 1.0, pos.y - radius - 1.0,
                                          pos.x + radius + 1.0, pos.y + radius + 1.0,
                                          candidates, 64);
        int any_hit = 0;
        for (size_t i = 0; i < n; ++i) {
            pra_contact_t c = pra_circle_vs_aabb(pos.x, pos.y, radius, &grid->obstacles[candidates[i]]);
            if (c.hit) {
                pos.x += c.mtv_x;
                pos.y += c.mtv_y;
                any_hit = 1;
            }
        }
        if (!any_hit) break;
    }
    return pos;
}

pra_tearoom_audit_t pra_audit_tearoom_clearance(const pra_aabb_t *tables, size_t table_count,
                                                double east_door_width_ft, double south_door_width_ft,
                                                double rider_radius_ft) {
    pra_tearoom_audit_t audit;
    audit.east_door_valid = (east_door_width_ft >= PRA_TEAROOM_DOOR_MIN_FT &&
                             east_door_width_ft <= PRA_TEAROOM_DOOR_MAX_FT) ? 1 : 0;
    audit.south_door_valid = (south_door_width_ft >= PRA_TEAROOM_DOOR_MIN_FT &&
                              south_door_width_ft <= PRA_TEAROOM_DOOR_MAX_FT) ? 1 : 0;
    audit.y200_path_clear = 1;
    audit.blocking_obstacle_id = -1;

    double half_band = (rider_radius_ft > 0.5) ? rider_radius_ft : 2.5;
    double band_min_y = PRA_TEAROOM_CORRIDOR_Y_FT - half_band;
    double band_max_y = PRA_TEAROOM_CORRIDOR_Y_FT + half_band;

    if (tables) {
        for (size_t i = 0; i < table_count; ++i) {
            if (tables[i].max_y > band_min_y && tables[i].min_y < band_max_y) {
                audit.y200_path_clear = 0;
                audit.blocking_obstacle_id = (int32_t)tables[i].id;
                break;
            }
        }
    }
    return audit;
}

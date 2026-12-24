/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Camera Spring & O(1) Tiled Culling Kernel (C11 Implementation)
 */

#include "camera_tiled_culling_kernel.h"

#include <math.h>
#include <string.h>

static void pra_step_critically_damped_1d(
    double *pos,
    double *vel,
    double target,
    double omega,
    double dt
) {
    /* Exact closed-form solution for x'' + 2*w*x' + w^2*(x - target) = 0 */
    double x0 = *pos - target;
    double v0 = *vel;
    double decay = exp(-omega * dt);
    double c1 = x0;
    double c2 = v0 + omega * x0;

    *pos = target + (c1 + c2 * dt) * decay;
    *vel = (c2 - omega * (c1 + c2 * dt)) * decay;
}

void pra_spring_camera_init(
    pra_spring_camera_t *cam,
    double start_x_ft,
    double start_y_ft,
    double zoom_px_per_ft
) {
    if (!cam) {
        return;
    }
    memset(cam, 0, sizeof(*cam));
    cam->pos_x_ft = start_x_ft;
    cam->pos_y_ft = start_y_ft;
    cam->zoom_px_per_ft = zoom_px_per_ft > 1.0 ? zoom_px_per_ft : 18.0;
    cam->omega_rad_s = PRA_DEFAULT_SPRING_OMEGA;
}

void pra_spring_camera_step(
    pra_spring_camera_t *cam,
    double target_x_ft,
    double target_y_ft,
    double dt_sec
) {
    if (!cam) {
        return;
    }
    double dt = dt_sec < 0.0 ? 0.0 : (dt_sec > 0.25 ? 0.25 : dt_sec);
    double omega = cam->omega_rad_s > 0.5 ? cam->omega_rad_s : PRA_DEFAULT_SPRING_OMEGA;
    pra_step_critically_damped_1d(&cam->pos_x_ft, &cam->vel_x_fps, target_x_ft, omega, dt);
    pra_step_critically_damped_1d(&cam->pos_y_ft, &cam->vel_y_fps, target_y_ft, omega, dt);
}

void pra_camera_view_aabb(
    const pra_spring_camera_t *cam,
    double viewport_w_px,
    double viewport_h_px,
    double pad_ft,
    pra_world_aabb_t *out_aabb
) {
    if (!cam || !out_aabb) {
        return;
    }
    double zoom = cam->zoom_px_per_ft > 1.0 ? cam->zoom_px_per_ft : 18.0;
    double half_w = (viewport_w_px * 0.5) / zoom + (pad_ft > 0.0 ? pad_ft : 0.0);
    double half_h = (viewport_h_px * 0.5) / zoom + (pad_ft > 0.0 ? pad_ft : 0.0);

    out_aabb->min_x_ft = cam->pos_x_ft - half_w;
    out_aabb->max_x_ft = cam->pos_x_ft + half_w;
    out_aabb->min_y_ft = cam->pos_y_ft - half_h;
    out_aabb->max_y_ft = cam->pos_y_ft + half_h;
}

bool pra_aabb_intersects(const pra_world_aabb_t *a, const pra_world_aabb_t *b) {
    if (!a || !b) {
        return false;
    }
    return (a->min_x_ft <= b->max_x_ft) && (a->max_x_ft >= b->min_x_ft) &&
           (a->min_y_ft <= b->max_y_ft) && (a->max_y_ft >= b->min_y_ft);
}

bool pra_circle_in_aabb(
    const pra_world_aabb_t *view,
    double cx_ft,
    double cy_ft,
    double radius_ft
) {
    if (!view) {
        return false;
    }
    double r = radius_ft > 0.0 ? radius_ft : 0.0;
    double clamped_x = cx_ft < view->min_x_ft ? view->min_x_ft : (cx_ft > view->max_x_ft ? view->max_x_ft : cx_ft);
    double clamped_y = cy_ft < view->min_y_ft ? view->min_y_ft : (cy_ft > view->max_y_ft ? view->max_y_ft : cy_ft);
    double dx = cx_ft - clamped_x;
    double dy = cy_ft - clamped_y;
    return (dx * dx + dy * dy) <= (r * r);
}

void pra_compute_visible_tile_window(
    const pra_world_aabb_t *view,
    double tile_size_ft,
    int32_t world_min_tile_x,
    int32_t world_max_tile_x,
    int32_t world_min_tile_y,
    int32_t world_max_tile_y,
    pra_tile_window_t *out_window
) {
    if (!view || !out_window) {
        return;
    }
    memset(out_window, 0, sizeof(*out_window));
    double tile = tile_size_ft > 0.5 ? tile_size_ft : PRA_ARCH_TILE_SIZE_FT;

    int32_t min_tx = (int32_t)floor(view->min_x_ft / tile);
    int32_t max_tx = (int32_t)floor(view->max_x_ft / tile);
    int32_t min_ty = (int32_t)floor(view->min_y_ft / tile);
    int32_t max_ty = (int32_t)floor(view->max_y_ft / tile);

    if (min_tx < world_min_tile_x) { min_tx = world_min_tile_x; }
    if (max_tx > world_max_tile_x) { max_tx = world_max_tile_x; }
    if (min_ty < world_min_tile_y) { min_ty = world_min_tile_y; }
    if (max_ty > world_max_tile_y) { max_ty = world_max_tile_y; }

    out_window->min_tile_x = min_tx;
    out_window->max_tile_x = max_tx;
    out_window->min_tile_y = min_ty;
    out_window->max_tile_y = max_ty;

    if (max_tx >= min_tx && max_ty >= min_ty) {
        uint64_t nx = (uint64_t)((int64_t)max_tx - (int64_t)min_tx + 1);
        uint64_t ny = (uint64_t)((int64_t)max_ty - (int64_t)min_ty + 1);
        uint64_t total = nx * ny;
        out_window->visible_tile_count = total > 0xFFFFFFFFull ? 0xFFFFFFFFu : (uint32_t)total;
    } else {
        out_window->visible_tile_count = 0u;
    }
}

double pra_portrait_camera_zoom(
    double base_landscape_zoom,
    double viewport_w_px,
    double viewport_h_px,
    bool retro_upper_mode
) {
    double base = base_landscape_zoom > 1.0 ? base_landscape_zoom : 18.0;
    double w = viewport_w_px > 64.0 ? viewport_w_px : 360.0;
    double h = viewport_h_px > 64.0 ? viewport_h_px : 640.0;
    double min_dim = w < h ? w : h;
    double ref_scale = min_dim / 720.0;
    double mode_factor = retro_upper_mode ? 0.92 : 1.05;
    double zoom = base * ref_scale * mode_factor;
    if (zoom < 6.0) { return 6.0; }
    if (zoom > 48.0) { return 48.0; }
    return zoom;
}

size_t pra_cull_aabb_batch(
    const pra_world_aabb_t *view,
    const pra_world_aabb_t *items,
    size_t item_count,
    uint32_t *out_visible_indices,
    size_t max_out
) {
    if (!view || !items || !out_visible_indices || max_out == 0u) {
        return 0u;
    }
    size_t written = 0u;
    for (size_t i = 0u; i < item_count && written < max_out; ++i) {
        if (pra_aabb_intersects(view, &items[i])) {
            out_visible_indices[written++] = (uint32_t)i;
        }
    }
    return written;
}

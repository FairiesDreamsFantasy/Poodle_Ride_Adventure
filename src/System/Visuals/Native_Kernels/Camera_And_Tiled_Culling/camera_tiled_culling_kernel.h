/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Camera Spring & O(1) Tiled Culling Kernel (C11 Header)
 * Analytical critically-damped spring camera follow, architectural tile-range culling,
 * AABB/circle frustum tests, and portrait framing zoom solver.
 */

#ifndef PRA_CAMERA_TILED_CULLING_KERNEL_H
#define PRA_CAMERA_TILED_CULLING_KERNEL_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ARCH_TILE_SIZE_FT 16.0
#define PRA_DEFAULT_SPRING_OMEGA 8.5

typedef struct pra_spring_camera {
    double pos_x_ft;
    double pos_y_ft;
    double vel_x_fps;
    double vel_y_fps;
    double zoom_px_per_ft;
    double omega_rad_s;
} pra_spring_camera_t;

typedef struct pra_world_aabb {
    double min_x_ft;
    double min_y_ft;
    double max_x_ft;
    double max_y_ft;
} pra_world_aabb_t;

typedef struct pra_tile_window {
    int32_t min_tile_x;
    int32_t max_tile_x;
    int32_t min_tile_y;
    int32_t max_tile_y;
    uint32_t visible_tile_count;
} pra_tile_window_t;

void pra_spring_camera_init(
    pra_spring_camera_t *cam,
    double start_x_ft,
    double start_y_ft,
    double zoom_px_per_ft
);

void pra_spring_camera_step(
    pra_spring_camera_t *cam,
    double target_x_ft,
    double target_y_ft,
    double dt_sec
);

void pra_camera_view_aabb(
    const pra_spring_camera_t *cam,
    double viewport_w_px,
    double viewport_h_px,
    double pad_ft,
    pra_world_aabb_t *out_aabb
);

bool pra_aabb_intersects(const pra_world_aabb_t *a, const pra_world_aabb_t *b);
bool pra_circle_in_aabb(
    const pra_world_aabb_t *view,
    double cx_ft,
    double cy_ft,
    double radius_ft
);

void pra_compute_visible_tile_window(
    const pra_world_aabb_t *view,
    double tile_size_ft,
    int32_t world_min_tile_x,
    int32_t world_max_tile_x,
    int32_t world_min_tile_y,
    int32_t world_max_tile_y,
    pra_tile_window_t *out_window
);

double pra_portrait_camera_zoom(
    double base_landscape_zoom,
    double viewport_w_px,
    double viewport_h_px,
    bool retro_upper_mode
);

size_t pra_cull_aabb_batch(
    const pra_world_aabb_t *view,
    const pra_world_aabb_t *items,
    size_t item_count,
    uint32_t *out_visible_indices,
    size_t max_out
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_CAMERA_TILED_CULLING_KERNEL_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file world_projection_lod.h
 * @brief Camera perspective projection, painter's depth sorting, viewport
 *        aspect-ratio layout (Desktop + Portrait Phone/Tablet with HUD above
 *        canvas), and 4-tier LOD/frustum culling kernels.
 */

#ifndef PRA_ENGINE_WORLD_PROJECTION_LOD_H
#define PRA_ENGINE_WORLD_PROJECTION_LOD_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIEW_MODE_DESKTOP_LANDSCAPE    0
#define PRA_VIEW_MODE_PHONE_PORTRAIT_RETRO 1
#define PRA_VIEW_MODE_PHONE_PORTRAIT_FULL  2
#define PRA_VIEW_MODE_TABLET_PORTRAIT_RETRO 3
#define PRA_VIEW_MODE_TABLET_PORTRAIT_FULL 4

#define PRA_LOD_ULTRA   0
#define PRA_LOD_HIGH    1
#define PRA_LOD_MEDIUM  2
#define PRA_LOD_LOW     3
#define PRA_LOD_CULLED  4

#define PRA_PROJ_ERR_OK           0
#define PRA_PROJ_ERR_INVALID_ARG  (-1)
#define PRA_PROJ_ERR_BEHIND_CAM   (-2)

typedef struct PraCameraState {
    double x_ft;
    double y_ft;
    double z_ft;
    double yaw_rad;
    double pitch_rad;
    double fov_y_rad;
    double near_ft;
    double far_ft;
    double viewport_w_px;
    double viewport_h_px;
} PraCameraState;

typedef struct PraProjectedPoint {
    double  screen_x_px;
    double  screen_y_px;
    double  depth_ft;
    double  scale_px_per_ft;
    int32_t visible;
} PraProjectedPoint;

typedef struct PraViewportLayout {
    double hud_top_px;
    double hud_height_px;
    double canvas_top_px;
    double canvas_left_px;
    double canvas_width_px;
    double canvas_height_px;
    double touch_deck_top_px;
    double touch_deck_height_px;
    int32_t hud_strictly_above_canvas;
} PraViewportLayout;

typedef struct PraDepthDrawItem {
    uint32_t entity_id;
    double   depth_ft;
    int32_t  layer_bias;
    uint8_t  lod_tier;
} PraDepthDrawItem;

typedef struct PraLodConfig {
    double ultra_max_ft;
    double high_max_ft;
    double medium_max_ft;
    double low_max_ft;
    double memory_pressure_scale; /* 1.0 normal, 0.65 conservative iPadOS mode */
} PraLodConfig;

int32_t pra_proj_world_to_screen(const PraCameraState *cam,
                                 double wx_ft,
                                 double wy_ft,
                                 double wz_ft,
                                 PraProjectedPoint *out_pt);

int32_t pra_proj_sphere_in_frustum(const PraCameraState *cam,
                                   double wx_ft,
                                   double wy_ft,
                                   double wz_ft,
                                   double radius_ft);

uint8_t pra_proj_compute_lod_tier(double distance_ft, const PraLodConfig *cfg);

int32_t pra_proj_sort_painters_order(PraDepthDrawItem *items, size_t count);

int32_t pra_proj_compute_viewport_layout(int32_t view_mode,
                                         double screen_w_px,
                                         double screen_h_px,
                                         double hud_height_px,
                                         int32_t touch_deck_visible,
                                         PraViewportLayout *out_layout);

double pra_proj_compute_pixel_ratio_budget(double device_dpr,
                                           double canvas_w_px,
                                           double canvas_h_px,
                                           double max_megapixels);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_WORLD_PROJECTION_LOD_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file world_projection_lod.c
 * @brief Deterministic C11 camera projection, painter's depth sorting,
 *        HUD-above-canvas viewport geometry, and LOD/DPR budgeting.
 */

#include "world_projection_lod.h"
#include <math.h>
#include <string.h>

#define PRA_PROJ_EPS 1.0e-9

int32_t pra_proj_world_to_screen(const PraCameraState *cam,
                                 double wx_ft,
                                 double wy_ft,
                                 double wz_ft,
                                 PraProjectedPoint *out_pt) {
    if (!cam || !out_pt ||
        !(cam->viewport_w_px > PRA_PROJ_EPS) ||
        !(cam->viewport_h_px > PRA_PROJ_EPS) ||
        !(cam->fov_y_rad > PRA_PROJ_EPS) ||
        !(cam->near_ft > PRA_PROJ_EPS)) {
        return PRA_PROJ_ERR_INVALID_ARG;
    }
    memset(out_pt, 0, sizeof(*out_pt));

    /* Translate into camera origin (world X=east, Y=north, Z=up) */
    double dx = wx_ft - cam->x_ft;
    double dy = wy_ft - cam->y_ft;
    double dz = wz_ft - cam->z_ft;

    /* Rotate by -yaw around Z (yaw=0 looks along +Y north, +X is right) */
    double cy = cos(cam->yaw_rad);
    double sy = sin(cam->yaw_rad);
    double rx =  dx * cy - dy * sy;
    double ry =  dx * sy + dy * cy;
    double rz =  dz;

    /* Rotate by -pitch around X (positive pitch looks downward toward floor) */
    double cp = cos(cam->pitch_rad);
    double sp = sin(cam->pitch_rad);
    double cam_right   = rx;
    double cam_forward = ry * cp - rz * sp;
    double cam_up      = ry * sp + rz * cp;

    out_pt->depth_ft = cam_forward;
    if (cam_forward < cam->near_ft || cam_forward > cam->far_ft) {
        out_pt->visible = 0;
        return PRA_PROJ_ERR_BEHIND_CAM;
    }

    double focal_px = (0.5 * cam->viewport_h_px) / tan(0.5 * cam->fov_y_rad);
    double scale = focal_px / cam_forward;
    double sx = 0.5 * cam->viewport_w_px + cam_right * scale;
    double sy_px = 0.5 * cam->viewport_h_px - cam_up * scale;

    out_pt->screen_x_px = sx;
    out_pt->screen_y_px = sy_px;
    out_pt->scale_px_per_ft = scale;
    out_pt->visible = (sx >= -0.25 * cam->viewport_w_px &&
                       sx <=  1.25 * cam->viewport_w_px &&
                       sy_px >= -0.25 * cam->viewport_h_px &&
                       sy_px <=  1.25 * cam->viewport_h_px) ? 1 : 0;
    return PRA_PROJ_ERR_OK;
}

int32_t pra_proj_sphere_in_frustum(const PraCameraState *cam,
                                   double wx_ft,
                                   double wy_ft,
                                   double wz_ft,
                                   double radius_ft) {
    if (!cam || radius_ft < 0.0 ||
        !(cam->viewport_w_px > PRA_PROJ_EPS) ||
        !(cam->viewport_h_px > PRA_PROJ_EPS)) {
        return 0;
    }
    double dx = wx_ft - cam->x_ft;
    double dy = wy_ft - cam->y_ft;
    double dz = wz_ft - cam->z_ft;

    double cy = cos(cam->yaw_rad);
    double sy = sin(cam->yaw_rad);
    double rx = dx * cy - dy * sy;
    double ry = dx * sy + dy * cy;
    double rz = dz;

    double cp = cos(cam->pitch_rad);
    double sp = sin(cam->pitch_rad);
    double cam_right   = rx;
    double cam_forward = ry * cp - rz * sp;
    double cam_up      = ry * sp + rz * cp;

    if (cam_forward + radius_ft < cam->near_ft || cam_forward - radius_ft > cam->far_ft) {
        return 0;
    }

    double half_v = tan(0.5 * cam->fov_y_rad);
    double aspect = cam->viewport_w_px / cam->viewport_h_px;
    double half_h = half_v * aspect;

    double max_up = cam_forward * half_v + radius_ft * sqrt(1.0 + half_v * half_v);
    double max_rt = cam_forward * half_h + radius_ft * sqrt(1.0 + half_h * half_h);

    if (fabs(cam_up) > max_up || fabs(cam_right) > max_rt) {
        return 0;
    }
    return 1;
}

uint8_t pra_proj_compute_lod_tier(double distance_ft, const PraLodConfig *cfg) {
    if (!cfg || distance_ft < 0.0) {
        return PRA_LOD_ULTRA;
    }
    double scale = cfg->memory_pressure_scale;
    if (!(scale > 0.1)) {
        scale = 1.0;
    }
    if (distance_ft <= cfg->ultra_max_ft * scale)  return PRA_LOD_ULTRA;
    if (distance_ft <= cfg->high_max_ft * scale)   return PRA_LOD_HIGH;
    if (distance_ft <= cfg->medium_max_ft * scale) return PRA_LOD_MEDIUM;
    if (distance_ft <= cfg->low_max_ft * scale)    return PRA_LOD_LOW;
    return PRA_LOD_CULLED;
}

/* Painter's order: lower layer_bias drawn first; within same layer, farther depth drawn first. */
static int32_t item_comes_before(const PraDepthDrawItem *a, const PraDepthDrawItem *b) {
    if (a->layer_bias != b->layer_bias) {
        return a->layer_bias < b->layer_bias;
    }
    if (a->depth_ft != b->depth_ft) {
        return a->depth_ft > b->depth_ft;
    }
    return a->entity_id < b->entity_id;
}

int32_t pra_proj_sort_painters_order(PraDepthDrawItem *items, size_t count) {
    if (!items && count > 0) {
        return PRA_PROJ_ERR_INVALID_ARG;
    }
    /* Stable insertion sort (deterministic, O(N) on nearly sorted frame-to-frame lists) */
    for (size_t i = 1; i < count; ++i) {
        PraDepthDrawItem key = items[i];
        size_t j = i;
        while (j > 0 && item_comes_before(&key, &items[j - 1])) {
            items[j] = items[j - 1];
            --j;
        }
        items[j] = key;
    }
    return PRA_PROJ_ERR_OK;
}

int32_t pra_proj_compute_viewport_layout(int32_t view_mode,
                                         double screen_w_px,
                                         double screen_h_px,
                                         double hud_height_px,
                                         int32_t touch_deck_visible,
                                         PraViewportLayout *out_layout) {
    if (!out_layout || !(screen_w_px > PRA_PROJ_EPS) || !(screen_h_px > PRA_PROJ_EPS)) {
        return PRA_PROJ_ERR_INVALID_ARG;
    }
    memset(out_layout, 0, sizeof(*out_layout));

    double safe_hud = (hud_height_px >= 0.0) ? hud_height_px : 0.0;
    if (safe_hud > screen_h_px * 0.35) {
        safe_hud = screen_h_px * 0.35;
    }

    /* Version 0.9.9.7 Scientific Invariant: HUD is ALWAYS anchored at top (y=0), ABOVE canvas */
    out_layout->hud_top_px = 0.0;
    out_layout->hud_height_px = safe_hud;

    double avail_h = screen_h_px - safe_hud;
    double deck_h = 0.0;

    if (view_mode == PRA_VIEW_MODE_DESKTOP_LANDSCAPE) {
        out_layout->canvas_top_px = safe_hud;
        out_layout->canvas_left_px = 0.0;
        out_layout->canvas_width_px = screen_w_px;
        out_layout->canvas_height_px = avail_h;
        out_layout->touch_deck_top_px = screen_h_px;
        out_layout->touch_deck_height_px = 0.0;
    } else if (view_mode == PRA_VIEW_MODE_PHONE_PORTRAIT_RETRO ||
               view_mode == PRA_VIEW_MODE_TABLET_PORTRAIT_RETRO) {
        double retro_aspect = (view_mode == PRA_VIEW_MODE_TABLET_PORTRAIT_RETRO) ? (16.0 / 10.0) : (4.0 / 3.0);
        double max_canvas_h = touch_deck_visible ? (avail_h * 0.54) : (avail_h * 0.72);
        double target_h = screen_w_px / retro_aspect;
        if (target_h > max_canvas_h) {
            target_h = max_canvas_h;
        }
        double target_w = target_h * retro_aspect;
        if (target_w > screen_w_px) {
            target_w = screen_w_px;
        }
        out_layout->canvas_top_px = safe_hud;
        out_layout->canvas_left_px = 0.5 * (screen_w_px - target_w);
        out_layout->canvas_width_px = target_w;
        out_layout->canvas_height_px = target_h;
        deck_h = touch_deck_visible ? (avail_h - target_h) : 0.0;
        out_layout->touch_deck_top_px = safe_hud + target_h;
        out_layout->touch_deck_height_px = deck_h;
    } else {
        /* Full-vertical portrait mode (Phone or Tablet) */
        deck_h = touch_deck_visible ? (avail_h * 0.28) : 0.0;
        out_layout->canvas_top_px = safe_hud;
        out_layout->canvas_left_px = 0.0;
        out_layout->canvas_width_px = screen_w_px;
        out_layout->canvas_height_px = avail_h - deck_h;
        out_layout->touch_deck_top_px = safe_hud + out_layout->canvas_height_px;
        out_layout->touch_deck_height_px = deck_h;
    }

    out_layout->hud_strictly_above_canvas =
        (out_layout->hud_top_px + out_layout->hud_height_px <= out_layout->canvas_top_px + PRA_PROJ_EPS) ? 1 : 0;
    return PRA_PROJ_ERR_OK;
}

double pra_proj_compute_pixel_ratio_budget(double device_dpr,
                                           double canvas_w_px,
                                           double canvas_h_px,
                                           double max_megapixels) {
    if (!(device_dpr > 0.25)) {
        device_dpr = 1.0;
    }
    if (!(canvas_w_px > PRA_PROJ_EPS) || !(canvas_h_px > PRA_PROJ_EPS) || !(max_megapixels > PRA_PROJ_EPS)) {
        return 1.0;
    }
    double max_pixels = max_megapixels * 1.0e6;
    double css_pixels = canvas_w_px * canvas_h_px;
    double max_dpr = sqrt(max_pixels / css_pixels);
    double chosen = (device_dpr < max_dpr) ? device_dpr : max_dpr;
    if (chosen < 0.75) {
        chosen = 0.75;
    }
    if (chosen > 2.0) {
        chosen = 2.0;
    }
    return chosen;
}

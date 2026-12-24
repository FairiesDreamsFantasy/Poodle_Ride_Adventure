/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file acoustic_raycasting_occlusion.c
 * @brief Deterministic C11 acoustic ray-segment occlusion, 1st-order mirror
 *        early reflections, and dynamic area echo scaler (120/250ms & 150/300ms).
 */

#include "acoustic_raycasting_occlusion.h"
#include <math.h>
#include <string.h>

#define PRA_ACRAY_EPS 1.0e-9

double pra_acray_wall_stc_db(uint8_t material) {
    switch (material) {
        case PRA_WALL_MAT_OPEN_DOOR:      return 0.0;
        case PRA_WALL_MAT_WOOD_PANEL:     return 9.5;
        case PRA_WALL_MAT_GLASS_PANE:     return 12.0;
        case PRA_WALL_MAT_PLASTER_STUD:   return 15.5;
        case PRA_WALL_MAT_STONE_MASONRY:  return 24.0;
        case PRA_WALL_MAT_STEEL_ELEVATOR: return 28.0;
        default:                          return 12.0;
    }
}

int32_t pra_acray_segment_intersect(double ax, double ay, double bx, double by,
                                    double cx, double cy, double dx, double dy,
                                    double *out_t, double *out_ix, double *out_iy) {
    double r_x = bx - ax, r_y = by - ay;
    double s_x = dx - cx, s_y = dy - cy;
    double denom = r_x * s_y - r_y * s_x;
    if (fabs(denom) <= PRA_ACRAY_EPS) {
        return 0;
    }
    double qpx = cx - ax, qpy = cy - ay;
    double t = (qpx * s_y - qpy * s_x) / denom;
    double u = (qpx * r_y - qpy * r_x) / denom;
    if (t >= PRA_ACRAY_EPS && t <= 1.0 - PRA_ACRAY_EPS && u >= 0.0 && u <= 1.0) {
        if (out_t)  *out_t  = t;
        if (out_ix) *out_ix = ax + t * r_x;
        if (out_iy) *out_iy = ay + t * r_y;
        return 1;
    }
    return 0;
}

int32_t pra_acray_evaluate_occlusion(const PraAcousticWall *walls,
                                     size_t wall_count,
                                     double src_x, double src_y,
                                     double lst_x, double lst_y,
                                     PraOcclusionResult *out_res) {
    if (!out_res) {
        return PRA_ACRAY_ERR_INVALID_ARG;
    }
    memset(out_res, 0, sizeof(*out_res));

    double dist = hypot(lst_x - src_x, lst_y - src_y);
    out_res->direct_distance_ft = dist;
    out_res->direct_delay_ms = (dist / PRA_ACRAY_SPEED_OF_SOUND_FPS) * 1000.0;

    int32_t crossed = 0;
    double loss_db = 0.0;
    if (walls && wall_count > 0) {
        for (size_t i = 0; i < wall_count; ++i) {
            if (walls[i].material == PRA_WALL_MAT_OPEN_DOOR) {
                continue;
            }
            if (pra_acray_segment_intersect(src_x, src_y, lst_x, lst_y,
                                            walls[i].x0_ft, walls[i].y0_ft,
                                            walls[i].x1_ft, walls[i].y1_ft,
                                            NULL, NULL, NULL)) {
                crossed++;
                loss_db += pra_acray_wall_stc_db(walls[i].material);
            }
        }
    }
    if (loss_db > 60.0) {
        loss_db = 60.0;
    }

    double dist_atten = 1.0 / (1.0 + 0.045 * dist);
    double occl_gain = pow(10.0, -loss_db / 20.0);
    double cutoff_hz = 18000.0 * pow(0.62, (double)crossed);
    if (cutoff_hz < 450.0) {
        cutoff_hz = 450.0;
    }

    out_res->walls_crossed = crossed;
    out_res->transmission_loss_db = loss_db;
    out_res->linear_gain = dist_atten * occl_gain;
    out_res->lowpass_cutoff_hz = cutoff_hz;
    return PRA_ACRAY_ERR_OK;
}

int32_t pra_acray_image_source_reflection(const PraAcousticWall *wall,
                                          double src_x, double src_y,
                                          double lst_x, double lst_y,
                                          PraEarlyReflection *out_ref) {
    if (!wall || !out_ref) {
        return PRA_ACRAY_ERR_INVALID_ARG;
    }
    memset(out_ref, 0, sizeof(*out_ref));
    if (wall->material == PRA_WALL_MAT_OPEN_DOOR) {
        return PRA_ACRAY_ERR_OK;
    }

    double wx = wall->x1_ft - wall->x0_ft;
    double wy = wall->y1_ft - wall->y0_ft;
    double wlen = hypot(wx, wy);
    if (wlen <= PRA_ACRAY_EPS) {
        return PRA_ACRAY_ERR_OK;
    }
    /* Unit normal */
    double nx = -wy / wlen;
    double ny =  wx / wlen;

    double d_src = (src_x - wall->x0_ft) * nx + (src_y - wall->y0_ft) * ny;
    double d_lst = (lst_x - wall->x0_ft) * nx + (lst_y - wall->y0_ft) * ny;
    /* Source and listener must lie on the same side of the reflecting wall */
    if (d_src * d_lst <= PRA_ACRAY_EPS) {
        return PRA_ACRAY_ERR_OK;
    }

    /* Mirror source across wall plane */
    double img_x = src_x - 2.0 * d_src * nx;
    double img_y = src_y - 2.0 * d_src * ny;

    double bx = 0.0, by = 0.0;
    if (!pra_acray_segment_intersect(img_x, img_y, lst_x, lst_y,
                                     wall->x0_ft, wall->y0_ft,
                                     wall->x1_ft, wall->y1_ft,
                                     NULL, &bx, &by)) {
        return PRA_ACRAY_ERR_OK;
    }

    double path_len = hypot(bx - src_x, by - src_y) + hypot(lst_x - bx, lst_y - by);
    double refl_coeff = sqrt(1.0 - fmin(0.99, fmax(0.02, wall->absorption_coeff)));
    out_ref->valid = 1;
    out_ref->bounce_x_ft = bx;
    out_ref->bounce_y_ft = by;
    out_ref->path_length_ft = path_len;
    out_ref->delay_ms = (path_len / PRA_ACRAY_SPEED_OF_SOUND_FPS) * 1000.0;
    out_ref->linear_gain = refl_coeff / (1.0 + 0.045 * path_len);
    return PRA_ACRAY_ERR_OK;
}

int32_t pra_acray_resolve_poodle_echo(uint32_t poodle_id,
                                      uint32_t area_acoustic_kind,
                                      PraDynamicEchoProfile *out_profile) {
    if (!out_profile) {
        return PRA_ACRAY_ERR_INVALID_ARG;
    }
    memset(out_profile, 0, sizeof(*out_profile));

    /* Native crafted delay timings: 120/250ms for Anninne-Amelia (id=2); 150/300ms for Abigay/Dymond/Abigail */
    if (poodle_id == 2u) {
        out_profile->tap1_delay_ms = 120.0;
        out_profile->tap2_delay_ms = 250.0;
    } else {
        out_profile->tap1_delay_ms = 150.0;
        out_profile->tap2_delay_ms = 300.0;
    }

    switch (area_acoustic_kind) {
        case PRA_AREA_ACOUSTIC_FOYER:
            out_profile->enabled = 1;
            out_profile->tap1_gain = 0.34;
            out_profile->tap2_gain = 0.19;
            out_profile->feedback_damping = 0.38;
            break;
        case PRA_AREA_ACOUSTIC_CELLAR:
            out_profile->enabled = 1;
            out_profile->tap1_gain = 0.42;
            out_profile->tap2_gain = 0.26;
            out_profile->feedback_damping = 0.46;
            break;
        case PRA_AREA_ACOUSTIC_PORCH:
            out_profile->enabled = 1;
            out_profile->tap1_gain = 0.16;
            out_profile->tap2_gain = 0.07;
            out_profile->feedback_damping = 0.18;
            break;
        case PRA_AREA_ACOUSTIC_TEA_ROOM:
            out_profile->enabled = 1;
            out_profile->tap1_gain = 0.22;
            out_profile->tap2_gain = 0.10;
            out_profile->feedback_damping = 0.24;
            break;
        case PRA_AREA_ACOUSTIC_GARDEN:
        case PRA_AREA_ACOUSTIC_STORYBOOK:
        default:
            /* Open garden & intimate storybook disable artificial echo bounces */
            out_profile->enabled = 0;
            out_profile->tap1_gain = 0.0;
            out_profile->tap2_gain = 0.0;
            out_profile->feedback_damping = 0.0;
            break;
    }
    return PRA_ACRAY_ERR_OK;
}

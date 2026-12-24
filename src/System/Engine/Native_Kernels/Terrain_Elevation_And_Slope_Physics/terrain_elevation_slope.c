/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file terrain_elevation_slope.c
 * @brief Deterministic C11 bilinear heightfield sampling, normal & grade
 *        kinematics, 19.5-ft Sky Ramp solver, and stair-riser validation.
 */

#include "terrain_elevation_slope.h"
#include <math.h>
#include <string.h>

#define PRA_TERRAIN_RAD2DEG 57.2957795130823208768
#define PRA_TERRAIN_EPS     1.0e-9

int32_t pra_terrain_init(PraHeightfield *hf,
                         int32_t cols, int32_t rows,
                         double cell_size_ft,
                         double origin_x_ft, double origin_y_ft) {
    if (!hf || cols < 2 || rows < 2 ||
        cols > PRA_TERRAIN_MAX_DIM || rows > PRA_TERRAIN_MAX_DIM ||
        !(cell_size_ft > PRA_TERRAIN_EPS)) {
        return PRA_TERRAIN_ERR_INVALID_ARG;
    }
    memset(hf, 0, sizeof(*hf));
    hf->cols = cols;
    hf->rows = rows;
    hf->cell_size_ft = cell_size_ft;
    hf->origin_x_ft = origin_x_ft;
    hf->origin_y_ft = origin_y_ft;
    return PRA_TERRAIN_ERR_OK;
}

int32_t pra_terrain_set_height(PraHeightfield *hf, int32_t cx, int32_t cy, double z_ft) {
    if (!hf) return PRA_TERRAIN_ERR_INVALID_ARG;
    if (cx < 0 || cy < 0 || cx >= hf->cols || cy >= hf->rows) {
        return PRA_TERRAIN_ERR_OUT_OF_BOUNDS;
    }
    hf->heights_ft[cy * hf->cols + cx] = z_ft;
    return PRA_TERRAIN_ERR_OK;
}

double pra_terrain_get_height(const PraHeightfield *hf, int32_t cx, int32_t cy) {
    if (!hf || hf->cols <= 0 || hf->rows <= 0) return 0.0;
    if (cx < 0) cx = 0;
    if (cy < 0) cy = 0;
    if (cx >= hf->cols) cx = hf->cols - 1;
    if (cy >= hf->rows) cy = hf->rows - 1;
    return hf->heights_ft[cy * hf->cols + cx];
}

int32_t pra_terrain_sample(const PraHeightfield *hf,
                           double wx_ft, double wy_ft,
                           PraTerrainSample *out_sample) {
    if (!hf || !out_sample || !(hf->cell_size_ft > PRA_TERRAIN_EPS)) {
        return PRA_TERRAIN_ERR_INVALID_ARG;
    }
    memset(out_sample, 0, sizeof(*out_sample));

    double gx = (wx_ft - hf->origin_x_ft) / hf->cell_size_ft;
    double gy = (wy_ft - hf->origin_y_ft) / hf->cell_size_ft;
    if (gx < 0.0) gx = 0.0;
    if (gy < 0.0) gy = 0.0;
    if (gx > (double)(hf->cols - 1)) gx = (double)(hf->cols - 1);
    if (gy > (double)(hf->rows - 1)) gy = (double)(hf->rows - 1);

    int32_t x0 = (int32_t)floor(gx);
    int32_t y0 = (int32_t)floor(gy);
    int32_t x1 = (x0 + 1 < hf->cols) ? (x0 + 1) : x0;
    int32_t y1 = (y0 + 1 < hf->rows) ? (y0 + 1) : y0;
    double u = gx - (double)x0;
    double v = gy - (double)y0;

    double z00 = pra_terrain_get_height(hf, x0, y0);
    double z10 = pra_terrain_get_height(hf, x1, y0);
    double z01 = pra_terrain_get_height(hf, x0, y1);
    double z11 = pra_terrain_get_height(hf, x1, y1);

    double z0 = z00 + (z10 - z00) * u;
    double z1 = z01 + (z11 - z01) * u;
    double elev = z0 + (z1 - z0) * v;

    /* Partial derivatives dz/dx and dz/dy */
    double dz_dx = ((z10 - z00) * (1.0 - v) + (z11 - z01) * v) / hf->cell_size_ft;
    double dz_dy = ((z01 - z00) * (1.0 - u) + (z11 - z10) * u) / hf->cell_size_ft;

    double nx = -dz_dx;
    double ny = -dz_dy;
    double nz = 1.0;
    double nlen = sqrt(nx * nx + ny * ny + nz * nz);
    nx /= nlen;
    ny /= nlen;
    nz /= nlen;

    double cos_slope = (nz > 1.0) ? 1.0 : ((nz < -1.0) ? -1.0 : nz);
    double slope_deg = acos(cos_slope) * PRA_TERRAIN_RAD2DEG;
    double grade_pct = hypot(dz_dx, dz_dy) * 100.0;

    out_sample->elevation_ft = elev;
    out_sample->nx = nx;
    out_sample->ny = ny;
    out_sample->nz = nz;
    out_sample->slope_deg = slope_deg;
    out_sample->grade_percent = grade_pct;
    out_sample->climbable = (slope_deg <= PRA_MAX_CLIMBABLE_SLOPE_DEG) ? 1 : 0;
    return PRA_TERRAIN_ERR_OK;
}

int32_t pra_terrain_slope_kinematics(const PraTerrainSample *sample,
                                     double move_dir_x, double move_dir_y,
                                     PraSlopeKinematics *out_kin) {
    if (!sample || !out_kin) {
        return PRA_TERRAIN_ERR_INVALID_ARG;
    }
    memset(out_kin, 0, sizeof(*out_kin));

    double dlen = hypot(move_dir_x, move_dir_y);
    double ux = (dlen > PRA_TERRAIN_EPS) ? (move_dir_x / dlen) : 0.0;
    double uy = (dlen > PRA_TERRAIN_EPS) ? (move_dir_y / dlen) : 0.0;

    /* Uphill projection: positive when moving against horizontal normal (-nx, -ny) */
    double sin_along = -(ux * sample->nx + uy * sample->ny);
    double g_tan = -PRA_TERRAIN_GRAVITY_FPS2 * sin_along;

    double speed_mult = 1.0;
    double stam_mult = 1.0;
    if (sin_along > 0.0) {
        /* Ascending */
        speed_mult = 1.0 - 0.72 * sin_along;
        if (speed_mult < 0.35) speed_mult = 0.35;
        stam_mult = 1.0 + 1.45 * sin_along;
    } else if (sin_along < 0.0) {
        /* Descending: slight momentum boost with cautious cap */
        speed_mult = 1.0 + 0.22 * (-sin_along);
        if (speed_mult > 1.15) speed_mult = 1.15;
        stam_mult = 1.0 - 0.18 * (-sin_along);
        if (stam_mult < 0.78) stam_mult = 0.78;
    }

    out_kin->speed_multiplier = speed_mult;
    out_kin->stamina_cost_multiplier = stam_mult;
    out_kin->gravity_tangent_fps2 = g_tan;
    out_kin->can_ascend = (sample->climbable || sin_along <= 0.0) ? 1 : 0;
    return PRA_TERRAIN_ERR_OK;
}

int32_t pra_terrain_sky_ramp_default(double center_x_ft,
                                     double start_y_ft, double end_y_ft,
                                     double base_z_ft, double top_z_ft,
                                     PraSkyRampSpec *out_spec) {
    if (!out_spec || fabs(end_y_ft - start_y_ft) <= PRA_TERRAIN_EPS) {
        return PRA_TERRAIN_ERR_INVALID_ARG;
    }
    out_spec->center_x_ft = center_x_ft;
    out_spec->width_ft = PRA_SKY_RAMP_WIDTH_FT; /* Strict 19.5 ft invariant */
    out_spec->start_y_ft = start_y_ft;
    out_spec->end_y_ft = end_y_ft;
    out_spec->base_z_ft = base_z_ft;
    out_spec->top_z_ft = top_z_ft;
    return PRA_TERRAIN_ERR_OK;
}

int32_t pra_terrain_query_sky_ramp(const PraSkyRampSpec *spec,
                                   double wx_ft, double wy_ft,
                                   PraSkyRampQuery *out_q) {
    if (!spec || !out_q) {
        return PRA_TERRAIN_ERR_INVALID_ARG;
    }
    memset(out_q, 0, sizeof(*out_q));
    double half_w = 0.5 * spec->width_ft;
    double dy = spec->end_y_ft - spec->start_y_ft;
    if (fabs(dy) <= PRA_TERRAIN_EPS || half_w <= PRA_TERRAIN_EPS) {
        return PRA_TERRAIN_ERR_INVALID_ARG;
    }

    double t = (wy_ft - spec->start_y_ft) / dy;
    int32_t in_x = (fabs(wx_ft - spec->center_x_ft) <= half_w) ? 1 : 0;
    int32_t in_y = (t >= 0.0 && t <= 1.0) ? 1 : 0;

    double tc = (t < 0.0) ? 0.0 : ((t > 1.0) ? 1.0 : t);
    double elev = spec->base_z_ft + (spec->top_z_ft - spec->base_z_ft) * tc;
    double incline = atan2(fabs(spec->top_z_ft - spec->base_z_ft), fabs(dy)) * PRA_TERRAIN_RAD2DEG;

    out_q->on_ramp = (in_x && in_y) ? 1 : 0;
    out_q->inside_tarcist_band = (in_x && t >= 0.85 && t <= 1.0) ? 1 : 0;
    out_q->normalized_progress = tc;
    out_q->elevation_ft = elev;
    out_q->incline_deg = incline;
    return PRA_TERRAIN_ERR_OK;
}

int32_t pra_terrain_can_step_stair(double current_z_ft,
                                   double next_z_ft,
                                   double max_riser_ft) {
    double cap = (max_riser_ft > PRA_TERRAIN_EPS) ? max_riser_ft : PRA_MAX_STAIR_RISER_FT;
    double delta = next_z_ft - current_z_ft;
    return (delta <= cap + PRA_TERRAIN_EPS) ? 1 : 0;
}

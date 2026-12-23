/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file terrain_elevation_slope.h
 * @brief Bilinear heightfield elevation & surface normal solver, Sky Ramp
 *        (strict 19.5 ft width) profile calculator, slope grade physics, and
 *        stair-riser traversal validator.
 */

#ifndef PRA_ENGINE_TERRAIN_ELEVATION_SLOPE_H
#define PRA_ENGINE_TERRAIN_ELEVATION_SLOPE_H

#include <stdint.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TERRAIN_MAX_DIM             32
#define PRA_TERRAIN_GRAVITY_FPS2        32.174
#define PRA_SKY_RAMP_WIDTH_FT           19.5
#define PRA_MAX_CLIMBABLE_SLOPE_DEG     38.0
#define PRA_MAX_STAIR_RISER_FT          0.75

#define PRA_TERRAIN_ERR_OK              0
#define PRA_TERRAIN_ERR_INVALID_ARG     (-1)
#define PRA_TERRAIN_ERR_OUT_OF_BOUNDS   (-2)

typedef struct PraHeightfield {
    int32_t cols;
    int32_t rows;
    double  cell_size_ft;
    double  origin_x_ft;
    double  origin_y_ft;
    double  heights_ft[PRA_TERRAIN_MAX_DIM * PRA_TERRAIN_MAX_DIM];
} PraHeightfield;

typedef struct PraTerrainSample {
    double  elevation_ft;
    double  nx;
    double  ny;
    double  nz;
    double  slope_deg;
    double  grade_percent;
    int32_t climbable;
} PraTerrainSample;

typedef struct PraSlopeKinematics {
    double  speed_multiplier;
    double  stamina_cost_multiplier;
    double  gravity_tangent_fps2;
    int32_t can_ascend;
} PraSlopeKinematics;

typedef struct PraSkyRampSpec {
    double center_x_ft;
    double width_ft; /* MUST be 19.5 ft */
    double start_y_ft;
    double end_y_ft;
    double base_z_ft;
    double top_z_ft;
} PraSkyRampSpec;

typedef struct PraSkyRampQuery {
    int32_t on_ramp;
    int32_t inside_tarcist_band;
    double  normalized_progress;
    double  elevation_ft;
    double  incline_deg;
} PraSkyRampQuery;

int32_t pra_terrain_init(PraHeightfield *hf,
                         int32_t cols, int32_t rows,
                         double cell_size_ft,
                         double origin_x_ft, double origin_y_ft);

int32_t pra_terrain_set_height(PraHeightfield *hf, int32_t cx, int32_t cy, double z_ft);
double  pra_terrain_get_height(const PraHeightfield *hf, int32_t cx, int32_t cy);

int32_t pra_terrain_sample(const PraHeightfield *hf,
                           double wx_ft, double wy_ft,
                           PraTerrainSample *out_sample);

int32_t pra_terrain_slope_kinematics(const PraTerrainSample *sample,
                                     double move_dir_x, double move_dir_y,
                                     PraSlopeKinematics *out_kin);

int32_t pra_terrain_sky_ramp_default(double center_x_ft,
                                     double start_y_ft, double end_y_ft,
                                     double base_z_ft, double top_z_ft,
                                     PraSkyRampSpec *out_spec);

int32_t pra_terrain_query_sky_ramp(const PraSkyRampSpec *spec,
                                   double wx_ft, double wy_ft,
                                   PraSkyRampQuery *out_q);

int32_t pra_terrain_can_step_stair(double current_z_ft,
                                   double next_z_ft,
                                   double max_riser_ft);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_TERRAIN_ELEVATION_SLOPE_H */

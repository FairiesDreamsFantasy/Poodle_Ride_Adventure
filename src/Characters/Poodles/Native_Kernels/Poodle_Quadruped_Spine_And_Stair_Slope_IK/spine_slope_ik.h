/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_SPINE_SLOPE_IK_H
#define PRA_PDL_SPINE_SLOPE_IK_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_SPINE_SKY_RAMP_WIDTH_FT 19.5

typedef struct PraPdlSpinePose {
    double shoulder_y_m;
    double hip_y_m;
    double mid_spine_y_m;
    double body_pitch_rad;
    double neck_compensation_rad;
    double head_y_m;
    double limb_extension_fl_m;
    double limb_extension_rl_m;
    bool on_sky_ramp;
} PraPdlSpinePose;

typedef struct PraPdlTerrainSample {
    double ground_front_y_m;
    double ground_rear_y_m;
    double wheelbase_m;
    double poodle_y_m;
    double rider_lean_y_m;
    double rider_lean_forward_rad;
    double x_offset_ft;
    bool is_sky_ramp_zone;
} PraPdlTerrainSample;

bool pra_pdl_spine_is_inside_sky_ramp(double x_offset_ft);
PraPdlSpinePose pra_pdl_spine_solve_pose(const PraPdlTerrainSample *sample, double nominal_leg_len_m);
double pra_pdl_spine_eval_bezier_y(const PraPdlSpinePose *pose, double s_01);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_SPINE_SLOPE_IK_H */

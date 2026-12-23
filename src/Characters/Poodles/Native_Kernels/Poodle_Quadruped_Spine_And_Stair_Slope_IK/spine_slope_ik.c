/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "spine_slope_ik.h"

#include <math.h>

bool pra_pdl_spine_is_inside_sky_ramp(double x_offset_ft) {
    return fabs(x_offset_ft) <= (0.5 * PRA_PDL_SPINE_SKY_RAMP_WIDTH_FT);
}

PraPdlSpinePose pra_pdl_spine_solve_pose(const PraPdlTerrainSample *sample, double nominal_leg_len_m) {
    PraPdlSpinePose out = {0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, false};
    if (!sample) return out;

    double wb = fmax(0.25, sample->wheelbase_m);
    double leg = fmax(0.18, nominal_leg_len_m);
    double dy = sample->ground_front_y_m - sample->ground_rear_y_m;
    double pitch = atan2(dy, wb);
    double max_pitch = 0.68;
    pitch = fmax(-max_pitch, fmin(max_pitch, pitch));

    double mid_ground = 0.5 * (sample->ground_front_y_m + sample->ground_rear_y_m);
    double lean_sag = 0.06 * sin(fmax(0.0, sample->rider_lean_forward_rad));
    double shoulder_y = sample->ground_front_y_m + leg - 0.5 * lean_sag;
    double hip_y = sample->ground_rear_y_m + leg;
    double mid_y = mid_ground + leg - lean_sag;

    out.shoulder_y_m = shoulder_y;
    out.hip_y_m = hip_y;
    out.mid_spine_y_m = mid_y;
    out.body_pitch_rad = pitch;
    /* Head Stability: counter-rotate cervical joint and lock head elevation to poodle_y_m */
    out.neck_compensation_rad = -pitch;
    out.head_y_m = sample->poodle_y_m;
    out.limb_extension_fl_m = fmax(0.10, shoulder_y - sample->ground_front_y_m);
    out.limb_extension_rl_m = fmax(0.10, hip_y - sample->ground_rear_y_m);
    out.on_sky_ramp = sample->is_sky_ramp_zone && pra_pdl_spine_is_inside_sky_ramp(sample->x_offset_ft);
    (void)sample->rider_lean_y_m; /* Intentionally decoupled from head_y_m per Head Stability Standardization */
    return out;
}

double pra_pdl_spine_eval_bezier_y(const PraPdlSpinePose *pose, double s_01) {
    if (!pose) return 0.0;
    double s = fmax(0.0, fmin(1.0, s_01));
    double u = 1.0 - s;
    /* Quadratic Bezier passing through rear hip -> mid spine control -> shoulder */
    double ctrl_y = 2.0 * pose->mid_spine_y_m - 0.5 * (pose->hip_y_m + pose->shoulder_y_m);
    return (u * u * pose->hip_y_m) + (2.0 * u * s * ctrl_y) + (s * s * pose->shoulder_y_m);
}

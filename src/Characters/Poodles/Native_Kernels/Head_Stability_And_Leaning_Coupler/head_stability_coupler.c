/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "head_stability_coupler.h"

#include <math.h>

static double clamp_val(double x, double lo, double hi) {
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

void pra_pdl_head_init(PraPdlHeadCouplerState *st, PraPdlCraftedId poodle_id) {
    if (!st) return;
    st->poodle_id = poodle_id;
    st->poodle_y_offset = 0.0;
    st->rider_lean_y_offset = 0.0;
    st->rider_lean_angle_rad = 0.0;
    st->head_y_offset = 0.0;
    st->cervical_pitch_comp_rad = 0.0;
    st->collar_tension_n = 0.0;
    st->grip_extension_norm = 0.0;
    st->occipital_x = 0.0;
    st->occipital_y = 0.0;
    st->invariant_locked = true;
}

double pra_pdl_head_compute_collar_tension(
    double lean_angle_rad,
    double grip_stretch_m,
    double grip_vel_mps,
    double gallop_accel_mps2
) {
    double theta = clamp_val(lean_angle_rad, 0.0, PRA_PDL_HEAD_MAX_LEAN_RAD);
    double stretch = clamp_val(grip_stretch_m, 0.0, 0.25);
    double inertial_pull = 14.0 * fabs(gallop_accel_mps2) * sin(theta);
    double spring_force = PRA_PDL_HEAD_COLLAR_STIFFNESS * stretch;
    double damper_force = PRA_PDL_HEAD_COLLAR_DAMPING * grip_vel_mps;
    double total = spring_force + damper_force + inertial_pull;
    return (total > 0.0) ? total : 0.0;
}

bool pra_pdl_head_solve_cervical_ik(
    double shoulder_x,
    double shoulder_y,
    double target_head_y,
    double bone1_len,
    double bone2_len,
    double *out_mid_x,
    double *out_mid_y
) {
    if (bone1_len <= 1e-6 || bone2_len <= 1e-6 || !out_mid_x || !out_mid_y) return false;
    double target_x = shoulder_x + 0.42 * (bone1_len + bone2_len);
    double dx = target_x - shoulder_x;
    double dy = target_head_y - shoulder_y;
    double dist = sqrt(dx * dx + dy * dy);
    double max_reach = 0.995 * (bone1_len + bone2_len);
    double min_reach = 1.005 * fabs(bone1_len - bone2_len);
    if (dist > max_reach) dist = max_reach;
    if (dist < min_reach) dist = min_reach;

    double cos_a = clamp_val(
        (dist * dist + bone1_len * bone1_len - bone2_len * bone2_len) / (2.0 * dist * bone1_len),
        -1.0,
        1.0
    );
    double base_angle = atan2(dy, dx);
    double elbow_angle = base_angle + acos(cos_a);
    *out_mid_x = shoulder_x + bone1_len * cos(elbow_angle);
    *out_mid_y = shoulder_y + bone1_len * sin(elbow_angle);
    return true;
}

void pra_pdl_head_solve_coupler(
    PraPdlHeadCouplerState *st,
    double poodle_y_offset,
    double rider_lean_angle_rad,
    double rider_mass_kg,
    double gallop_accel_mps2
) {
    if (!st) return;
    double theta = clamp_val(rider_lean_angle_rad, 0.0, PRA_PDL_HEAD_MAX_LEAN_RAD);
    double torso_lever_m = 0.48;
    double mass = (rider_mass_kg > 10.0) ? rider_mass_kg : 42.0;

    /* Rider's downward chest shift increases smoothly with lean */
    double rider_drop = -torso_lever_m * (1.0 - cos(theta)) * (1.0 + 0.002 * mass);
    st->poodle_y_offset = poodle_y_offset;
    st->rider_lean_angle_rad = theta;
    st->rider_lean_y_offset = poodle_y_offset + rider_drop;

    /* Standardized Head Stability across Abigay, Anninne-Amelia, Dymond, and Abigail:
       Head elevation remains strictly locked to poodle_y_offset, ignoring rider_drop. */
    st->head_y_offset = poodle_y_offset;
    st->cervical_pitch_comp_rad = -theta * 0.65;
    st->grip_extension_norm = clamp_val(theta / PRA_PDL_HEAD_MAX_LEAN_RAD, 0.0, 1.0);
    st->collar_tension_n = pra_pdl_head_compute_collar_tension(
        theta,
        0.12 * st->grip_extension_norm,
        0.05 * sin(theta),
        gallop_accel_mps2
    );

    double mid_x = 0.0, mid_y = 0.0;
    if (pra_pdl_head_solve_cervical_ik(0.0, poodle_y_offset + rider_drop * 0.15, poodle_y_offset, 0.28, 0.24, &mid_x, &mid_y)) {
        st->occipital_x = mid_x;
        st->occipital_y = poodle_y_offset;
    }
    st->invariant_locked = true;
}

bool pra_pdl_head_invariant_verified(const PraPdlHeadCouplerState *st, double epsilon) {
    if (!st) return false;
    double eps = (epsilon > 0.0) ? epsilon : 1e-9;
    return st->invariant_locked && fabs(st->head_y_offset - st->poodle_y_offset) <= eps;
}

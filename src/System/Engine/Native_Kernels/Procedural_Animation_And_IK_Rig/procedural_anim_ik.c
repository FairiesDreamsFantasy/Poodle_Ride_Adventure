/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file procedural_anim_ik.c
 * @brief Deterministic C11 Law-of-Cosines 2-bone IK solver, 4-limb crafted
 *        poodle gait pose synthesizer, Anninne-Amelia 45-deg tail stance, and
 *        Babylonian isolation enforcement.
 */

#include "procedural_anim_ik.h"
#include <math.h>
#include <string.h>

#define PRA_IK_PI  3.14159265358979323846
#define PRA_IK_EPS 1.0e-9

static double clamp_d(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

int32_t pra_ik_solve_two_bone(double root_x, double root_y,
                              double target_x, double target_y,
                              double len_upper, double len_lower,
                              int32_t bend_direction,
                              PraTwoBoneIkResult *out_res) {
    if (!out_res || !(len_upper > PRA_IK_EPS) || !(len_lower > PRA_IK_EPS)) {
        return PRA_IK_ERR_INVALID_ARG;
    }
    memset(out_res, 0, sizeof(*out_res));

    double dx = target_x - root_x;
    double dy = target_y - root_y;
    double raw_dist = hypot(dx, dy);

    double min_reach = fabs(len_upper - len_lower) + 1.0e-5;
    double max_reach = (len_upper + len_lower) - 1.0e-5;
    double dist = raw_dist;
    int32_t clamped = 0;
    if (dist < min_reach) {
        dist = min_reach;
        clamped = 1;
    } else if (dist > max_reach) {
        dist = max_reach;
        clamped = 1;
    }

    double base_angle = (raw_dist > PRA_IK_EPS) ? atan2(dy, dx) : (-0.5 * PRA_IK_PI);

    /* Law of Cosines for interior angles */
    double cos_a = (len_upper * len_upper + dist * dist - len_lower * len_lower) / (2.0 * len_upper * dist);
    cos_a = clamp_d(cos_a, -1.0, 1.0);
    double alpha = acos(cos_a);

    double cos_b = (len_upper * len_upper + len_lower * len_lower - dist * dist) / (2.0 * len_upper * len_lower);
    cos_b = clamp_d(cos_b, -1.0, 1.0);
    double beta = acos(cos_b);

    double sign = (bend_direction >= 0) ? 1.0 : -1.0;
    double upper_ang = base_angle + sign * alpha;
    double lower_ang = upper_ang - sign * (PRA_IK_PI - beta);

    double jx = root_x + len_upper * cos(upper_ang);
    double jy = root_y + len_upper * sin(upper_ang);
    double ex = jx + len_lower * cos(lower_ang);
    double ey = jy + len_lower * sin(lower_ang);

    out_res->upper_angle_rad = upper_ang;
    out_res->lower_angle_rad = lower_ang;
    out_res->joint_x = jx;
    out_res->joint_y = jy;
    out_res->end_x = ex;
    out_res->end_y = ey;
    out_res->target_clamped = clamped;
    return PRA_IK_ERR_OK;
}

double pra_ik_tail_angle_deg(uint32_t poodle_id,
                             double phase_01,
                             double excitement_01) {
    double exc = clamp_d(excitement_01, 0.0, 1.0);
    /* Anninne-Amelia Rose Julisus (id=2): precise 45-degree resting tail stance */
    if (poodle_id == 2u) {
        double sway = 3.5 * exc * sin(2.0 * PRA_IK_PI * phase_01);
        return PRA_ANNINNE_TAIL_STANCE_DEG + sway;
    }
    double base = 52.0;
    double sway = (6.0 + 8.0 * exc) * sin(2.0 * PRA_IK_PI * phase_01);
    return base + sway;
}

int32_t pra_ik_compute_crafted_pose(uint32_t poodle_id,
                                    uint32_t gait_mode,
                                    double elapsed_ms,
                                    double rider_lean_y_offset,
                                    PraQuadrupedPose *out_pose) {
    if (!out_pose || !(elapsed_ms >= 0.0)) {
        return PRA_IK_ERR_INVALID_ARG;
    }
    /* Strict Babylonian isolation: Olga-Olivia (90) and Priscilla (91) MUST NOT use crafted gait/IK */
    if (poodle_id == 90u || poodle_id == 91u) {
        memset(out_pose, 0, sizeof(*out_pose));
        return PRA_IK_ERR_BABYLONIAN_ISOLATED;
    }
    (void)rider_lean_y_offset; /* Head stability: rider lean NEVER perturbs poodle head Y */
    memset(out_pose, 0, sizeof(*out_pose));

    double period_ms = 800.0;
    double duty_factor = 0.65;
    double max_lift = 0.25;
    double max_stride = 0.55;
    double bob_amp = 0.08;
    double phase_offsets[4] = { 0.0, 0.5, 0.25, 0.75 }; /* FL, FR, HL, HR */

    switch (gait_mode) {
        case PRA_IK_GAIT_IDLE:
            period_ms = 2400.0;
            duty_factor = 1.0;
            max_lift = 0.0;
            max_stride = 0.0;
            bob_amp = 0.015;
            break;
        case PRA_IK_GAIT_NYHABINGHI_SLOW:
            /* Heartbeat 1-2 Nyhabinghi slow walking cadence */
            period_ms = 1120.0;
            duty_factor = 0.74;
            max_lift = 0.22;
            max_stride = 0.42;
            bob_amp = 0.05;
            break;
        case PRA_IK_GAIT_WALK:
            period_ms = 760.0;
            duty_factor = 0.68;
            max_lift = 0.28;
            max_stride = 0.60;
            bob_amp = 0.07;
            break;
        case PRA_IK_GAIT_TROT:
            period_ms = 540.0;
            duty_factor = 0.50;
            max_lift = 0.42;
            max_stride = 0.92;
            bob_amp = 0.11;
            phase_offsets[0] = 0.0; phase_offsets[1] = 0.5;
            phase_offsets[2] = 0.5; phase_offsets[3] = 0.0;
            break;
        case PRA_IK_GAIT_GALLOP_STD_AA_300MS:
            /* Standardization "AA" 1-2-3 300ms gallop (Abigail Marigold Kenyatta) */
            period_ms = 300.0;
            duty_factor = 0.36;
            max_lift = 0.68;
            max_stride = 1.48;
            bob_amp = 0.18;
            phase_offsets[0] = 0.00; phase_offsets[1] = 0.14;
            phase_offsets[2] = 0.52; phase_offsets[3] = 0.66;
            break;
        case PRA_IK_GAIT_GALLOP_STD_A_400MS:
        default:
            /* Standardization "A" 1-2-3 400ms gallop (Abigay, Anninne-Amelia, Dymond) */
            period_ms = (poodle_id == 4u) ? 300.0 : 400.0;
            duty_factor = 0.38;
            max_lift = 0.65;
            max_stride = 1.40;
            bob_amp = 0.16;
            phase_offsets[0] = 0.00; phase_offsets[1] = 0.15;
            phase_offsets[2] = 0.54; phase_offsets[3] = 0.68;
            break;
    }

    double base_phase = fmod(elapsed_ms / period_ms, 1.0);
    if (base_phase < 0.0) base_phase += 1.0;

    double rhythm_y = bob_amp * sin(2.0 * PRA_IK_PI * base_phase);
    out_pose->poodle_rhythm_y_offset = rhythm_y;
    out_pose->head_y_offset = rhythm_y; /* Standardization "A" Head Stability */
    out_pose->stride_period_ms = period_ms;
    out_pose->tail_angle_deg = pra_ik_tail_angle_deg(
        poodle_id,
        base_phase,
        (gait_mode == PRA_IK_GAIT_IDLE) ? 0.0 : 0.65
    );

    for (int i = 0; i < 4; ++i) {
        double p = fmod(base_phase + phase_offsets[i], 1.0);
        if (duty_factor >= 0.999 || p < duty_factor) {
            /* Stance phase: foot planted on ground, sweeping backward */
            double s = (duty_factor > PRA_IK_EPS) ? (p / duty_factor) : 0.0;
            out_pose->leg_in_stance[i] = 1u;
            out_pose->leg_lift_ft[i] = 0.0;
            out_pose->leg_stride_ft[i] = max_stride * (0.5 - s);
        } else {
            /* Swing phase: foot lifted along smooth sine arc */
            double sw = (p - duty_factor) / (1.0 - duty_factor);
            out_pose->leg_in_stance[i] = 0u;
            out_pose->leg_lift_ft[i] = max_lift * sin(PRA_IK_PI * sw);
            out_pose->leg_stride_ft[i] = max_stride * (-0.5 + sw);
        }
    }
    return PRA_IK_ERR_OK;
}

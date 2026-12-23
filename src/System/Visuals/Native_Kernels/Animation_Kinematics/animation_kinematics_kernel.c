/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadruped Animation Kinematics Kernel (C11 Implementation)
 */

#include "animation_kinematics_kernel.h"

#include <math.h>
#include <string.h>

#ifndef PRA_PI
#define PRA_PI 3.14159265358979323846
#endif

double pra_kin_gallop_period_ms(pra_poodle_profile_id_t profile) {
    switch (profile) {
        case PRA_POODLE_ABIGAIL:
            return PRA_STD_AA_GALLOP_PERIOD_MS; /* 300ms Standardization "AA" */
        case PRA_POODLE_ABIGAY:
        case PRA_POODLE_ANNINNE_AMELIA:
        case PRA_POODLE_DYMOND:
            return PRA_STD_A_GALLOP_PERIOD_MS;  /* 400ms Standardization "A" */
        case PRA_POODLE_BABYLONIAN_ISOLATED:
        default:
            /* Zero-Fallback Policy: isolated non-crafted characters do NOT use 300/400ms gallop */
            return 0.0;
    }
}

void pra_kin_evaluate_gait_pose(
    pra_poodle_profile_id_t profile,
    pra_gait_tier_t gait,
    double elapsed_ms,
    double rider_lean_rad,
    pra_quadruped_pose_t *out_pose
) {
    (void)rider_lean_rad; /* Explicitly unused for head_y_offset: Head Stability Standardization */
    if (!out_pose) {
        return;
    }
    memset(out_pose, 0, sizeof(*out_pose));

    if (profile == PRA_POODLE_BABYLONIAN_ISOLATED) {
        /* Strictly separated from crafted poodle rhythms and 1-2-3 gallop architecture */
        double jerky = ((int)(elapsed_ms / 135.0) % 2 == 0) ? 0.12 : -0.09;
        out_pose->poodle_y_offset = jerky;
        out_pose->head_y_offset = jerky;
        out_pose->tail_angle_deg = 12.0;
        out_pose->uses_crafted_architecture = false;
        return;
    }

    out_pose->uses_crafted_architecture = true;
    out_pose->tail_angle_deg = (profile == PRA_POODLE_ANNINNE_AMELIA)
        ? PRA_ANNINNE_TAIL_STANCE_DEG
        : 38.0;

    if (gait == PRA_GAIT_IDLE) {
        double breathe = 0.025 * sin(elapsed_ms * 0.0025);
        out_pose->poodle_y_offset = breathe;
        out_pose->head_y_offset = breathe;
        return;
    }

    double period_ms = 650.0;
    double bounce_amp = 0.08;
    switch (gait) {
        case PRA_GAIT_VERY_SLOW_NYHABINGHI:
            period_ms = 1120.0;
            bounce_amp = 0.05;
            break;
        case PRA_GAIT_SLOW_NYHABINGHI:
            period_ms = 860.0;
            bounce_amp = 0.07;
            break;
        case PRA_GAIT_WALK:
            period_ms = 640.0;
            bounce_amp = 0.09;
            break;
        case PRA_GAIT_TROT:
            period_ms = 480.0;
            bounce_amp = 0.14;
            break;
        case PRA_GAIT_GALLOP_123:
            period_ms = pra_kin_gallop_period_ms(profile);
            bounce_amp = 0.24;
            break;
        default:
            break;
    }

    double norm_phase = fmod(elapsed_ms >= 0.0 ? elapsed_ms : 0.0, period_ms) / period_ms;
    double rad = norm_phase * 2.0 * PRA_PI;

    if (gait == PRA_GAIT_GALLOP_123) {
        /* Iconic 1-2-3 rotary gallop phase offsets */
        out_pose->hind_left_phase  = sin(rad);
        out_pose->hind_right_phase = sin(rad - 0.65);
        out_pose->front_left_phase = sin(rad - 1.55);
        out_pose->front_right_phase = sin(rad - 2.15);
        out_pose->poodle_y_offset = bounce_amp * fabs(sin(rad));

        if (norm_phase < 0.30) {
            out_pose->active_gallop_beat = 1u;
        } else if (norm_phase < 0.60) {
            out_pose->active_gallop_beat = 2u;
        } else {
            out_pose->active_gallop_beat = 3u;
        }
    } else if (gait == PRA_GAIT_VERY_SLOW_NYHABINGHI || gait == PRA_GAIT_SLOW_NYHABINGHI) {
        /* Nyhabinghi 4-beat heartbeat pulse weighting */
        double pulse = 0.65 * sin(rad) + 0.35 * sin(2.0 * rad);
        out_pose->front_left_phase  = sin(rad);
        out_pose->hind_right_phase  = sin(rad + PRA_PI * 0.5);
        out_pose->front_right_phase = sin(rad + PRA_PI);
        out_pose->hind_left_phase   = sin(rad + PRA_PI * 1.5);
        out_pose->poodle_y_offset = bounce_amp * fabs(pulse);
    } else {
        /* Diagonal trot / standard walk */
        out_pose->front_left_phase  = sin(rad);
        out_pose->hind_right_phase  = sin(rad);
        out_pose->front_right_phase = sin(rad + PRA_PI);
        out_pose->hind_left_phase   = sin(rad + PRA_PI);
        out_pose->poodle_y_offset = bounce_amp * fabs(sin(rad));
    }

    /* Head Stability Standardization: head elevation tracks poodle_y_offset exclusively */
    out_pose->head_y_offset = out_pose->poodle_y_offset;
}

void pra_kin_evaluate_jump_arc(
    pra_poodle_profile_id_t profile,
    double initial_v_fps,
    double forward_speed_fps,
    double time_since_launch_sec,
    pra_jump_arc_sample_t *out_sample
) {
    if (!out_sample) {
        return;
    }
    memset(out_sample, 0, sizeof(*out_sample));

    /* Babylonian characters strictly excluded from crafted jump/running-jump architecture */
    if (profile == PRA_POODLE_BABYLONIAN_ISOLATED || initial_v_fps <= 0.0) {
        out_sample->landed = true;
        return;
    }

    double t = time_since_launch_sec < 0.0 ? 0.0 : time_since_launch_sec;
    double total_flight_sec = (2.0 * initial_v_fps) / PRA_GRAVITY_FPS2;
    double height = initial_v_fps * t - 0.5 * PRA_GRAVITY_FPS2 * t * t;
    double vel = initial_v_fps - PRA_GRAVITY_FPS2 * t;

    if (height <= 0.0 && t > 0.0) {
        out_sample->height_ft = 0.0;
        out_sample->vertical_vel_fps = 0.0;
        out_sample->pitch_rad = 0.0;
        out_sample->normalized_progress = 1.0;
        out_sample->landed = true;
        /* Hind-paw settle occurs ~45-70ms after fore-paw contact */
        double post_contact_ms = (t - total_flight_sec) * 1000.0;
        out_sample->forepaw_touchdown_window = (post_contact_ms >= 0.0 && post_contact_ms <= 28.0);
        out_sample->hindpaw_settle_window = (post_contact_ms >= 42.0 && post_contact_ms <= 82.0);
        return;
    }

    out_sample->height_ft = height > 0.0 ? height : 0.0;
    out_sample->vertical_vel_fps = vel;
    out_sample->normalized_progress = total_flight_sec > 1e-6 ? (t / total_flight_sec) : 0.0;
    double horiz = forward_speed_fps > 1.0 ? forward_speed_fps : 6.0;
    out_sample->pitch_rad = atan2(vel, horiz) * 0.35;
    out_sample->landed = false;
}

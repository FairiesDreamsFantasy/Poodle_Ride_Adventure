/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadruped Animation Kinematics Kernel (C11 Header)
 * Evaluates Standardization "A" (400ms) and "AA" (300ms) 1-2-3 gallop cycles,
 * Nyhabinghi slow-walk rhythms, 45-deg tail stance, and two-phase ballistic jump arcs.
 */

#ifndef PRA_ANIMATION_KINEMATICS_KERNEL_H
#define PRA_ANIMATION_KINEMATICS_KERNEL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_STD_A_GALLOP_PERIOD_MS 400.0
#define PRA_STD_AA_GALLOP_PERIOD_MS 300.0
#define PRA_ANNINNE_TAIL_STANCE_DEG 45.0
#define PRA_GRAVITY_FPS2 32.174

typedef enum pra_poodle_profile_id {
    PRA_POODLE_ABIGAY = 0,
    PRA_POODLE_ANNINNE_AMELIA = 1,
    PRA_POODLE_DYMOND = 2,
    PRA_POODLE_ABIGAIL = 3,
    PRA_POODLE_BABYLONIAN_ISOLATED = 4
} pra_poodle_profile_id_t;

typedef enum pra_gait_tier {
    PRA_GAIT_IDLE = 0,
    PRA_GAIT_VERY_SLOW_NYHABINGHI = 1,
    PRA_GAIT_SLOW_NYHABINGHI = 2,
    PRA_GAIT_WALK = 3,
    PRA_GAIT_TROT = 4,
    PRA_GAIT_GALLOP_123 = 5
} pra_gait_tier_t;

typedef struct pra_quadruped_pose {
    double poodle_y_offset;
    double head_y_offset;       /* Strictly equals poodle_y_offset (Head Stability) */
    double front_left_phase;
    double front_right_phase;
    double hind_left_phase;
    double hind_right_phase;
    double tail_angle_deg;
    uint8_t active_gallop_beat; /* 0 = idle/walk, 1..3 = iconic 1-2-3 beat */
    bool uses_crafted_architecture;
} pra_quadruped_pose_t;

typedef struct pra_jump_arc_sample {
    double height_ft;
    double vertical_vel_fps;
    double pitch_rad;
    double normalized_progress;
    bool forepaw_touchdown_window;
    bool hindpaw_settle_window;
    bool landed;
} pra_jump_arc_sample_t;

double pra_kin_gallop_period_ms(pra_poodle_profile_id_t profile);
void pra_kin_evaluate_gait_pose(
    pra_poodle_profile_id_t profile,
    pra_gait_tier_t gait,
    double elapsed_ms,
    double rider_lean_rad,
    pra_quadruped_pose_t *out_pose
);
void pra_kin_evaluate_jump_arc(
    pra_poodle_profile_id_t profile,
    double initial_v_fps,
    double forward_speed_fps,
    double time_since_launch_sec,
    pra_jump_arc_sample_t *out_sample
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ANIMATION_KINEMATICS_KERNEL_H */

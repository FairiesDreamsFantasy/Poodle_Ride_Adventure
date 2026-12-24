/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file procedural_anim_ik.h
 * @brief Analytical 2-bone limb IK (Law of Cosines), 4-leg crafted gait phase
 *        synthesizer (Std A 400ms, Std AA 300ms, Nyhabinghi slow walks),
 *        Anninne-Amelia 45-deg tail stance harmonic solver, and strict
 *        Babylonian isolation guard.
 */

#ifndef PRA_ENGINE_PROCEDURAL_ANIM_IK_H
#define PRA_ENGINE_PROCEDURAL_ANIM_IK_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ANNINNE_TAIL_STANCE_DEG     45.0

#define PRA_IK_GAIT_IDLE                0u
#define PRA_IK_GAIT_NYHABINGHI_SLOW     1u
#define PRA_IK_GAIT_WALK                2u
#define PRA_IK_GAIT_TROT                3u
#define PRA_IK_GAIT_GALLOP_STD_A_400MS  4u
#define PRA_IK_GAIT_GALLOP_STD_AA_300MS 5u

#define PRA_IK_ERR_OK                   0
#define PRA_IK_ERR_INVALID_ARG          (-1)
#define PRA_IK_ERR_BABYLONIAN_ISOLATED  (-10)

typedef struct PraTwoBoneIkResult {
    double  upper_angle_rad;
    double  lower_angle_rad;
    double  joint_x;
    double  joint_y;
    double  end_x;
    double  end_y;
    int32_t target_clamped;
} PraTwoBoneIkResult;

typedef struct PraQuadrupedPose {
    double  poodle_rhythm_y_offset;
    double  head_y_offset;        /* Strictly equals poodle_rhythm_y_offset */
    double  tail_angle_deg;
    double  leg_lift_ft[4];       /* FL, FR, HL, HR */
    double  leg_stride_ft[4];     /* FL, FR, HL, HR */
    uint8_t leg_in_stance[4];     /* 1=ground contact, 0=swing */
    double  stride_period_ms;
} PraQuadrupedPose;

int32_t pra_ik_solve_two_bone(double root_x, double root_y,
                              double target_x, double target_y,
                              double len_upper, double len_lower,
                              int32_t bend_direction,
                              PraTwoBoneIkResult *out_res);

int32_t pra_ik_compute_crafted_pose(uint32_t poodle_id,
                                    uint32_t gait_mode,
                                    double elapsed_ms,
                                    double rider_lean_y_offset,
                                    PraQuadrupedPose *out_pose);

double  pra_ik_tail_angle_deg(uint32_t poodle_id,
                              double phase_01,
                              double excitement_01);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_PROCEDURAL_ANIM_IK_H */

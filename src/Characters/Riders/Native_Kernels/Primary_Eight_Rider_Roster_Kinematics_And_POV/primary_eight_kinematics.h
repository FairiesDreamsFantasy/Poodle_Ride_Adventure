/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_RDR_PRIMARY_EIGHT_KINEMATICS_H
#define PRA_RDR_PRIMARY_EIGHT_KINEMATICS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraRdrPrimaryId {
    PRA_RDR_FAIRY_RIDER = 0,
    PRA_RDR_MARY = 1,
    PRA_RDR_EDWARD = 2,
    PRA_RDR_GEORGE_BLAKE = 3,
    PRA_RDR_ANGELA_BLAKE = 4,
    PRA_RDR_SEAN_WHITE = 5,
    PRA_RDR_SHANNON_WHITE = 6,
    PRA_RDR_FEMMY = 7,
    PRA_RDR_COUNT_PRIMARY = 8
} PraRdrPrimaryId;

typedef struct PraRdrPrimarySpec {
    PraRdrPrimaryId id;
    const char *canonical_id;
    const char *display_name;
    double height_inches;
    double camera_height_offset;
    double eye_level_offset;
    double field_of_view_deg;
    bool is_compact_rider;
    bool is_babylon_free;
} PraRdrPrimarySpec;

typedef struct PraRdrSaddleKinematicsInput {
    PraRdrPrimaryId rider_id;
    double poodle_y_offset;
    double poodle_head_y_base;
    double lean_forward_01;
    double gallop_phase_rad;
    double speed_fps;
} PraRdrSaddleKinematicsInput;

typedef struct PraRdrSaddleKinematicsFrame {
    double rider_torso_y_offset;
    double rider_forward_pitch_deg;
    double stirrup_drop_in;
    double pov_camera_height_world;
    double pov_fov_deg;
    double collar_grasp_tension_n;
    double mounted_poodle_head_y;
    bool head_stability_preserved;
    bool compact_proportion_active;
} PraRdrSaddleKinematicsFrame;

const PraRdrPrimarySpec *pra_rdr_primary_get_spec(PraRdrPrimaryId id);

PraRdrSaddleKinematicsFrame pra_rdr_primary_eval_kinematics(
    const PraRdrSaddleKinematicsInput *input
);

bool pra_rdr_primary_verify_all_eight_babylon_free(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_RDR_PRIMARY_EIGHT_KINEMATICS_H */

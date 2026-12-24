/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ARC_STAFF_ROSTER_PHYSICS_H
#define PRA_ARC_STAFF_ROSTER_PHYSICS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ARC_STAFF_COUNT 8

typedef enum PraArcStaffVariantId {
    PRA_ARC_VARIANT_1_ALTHEA_ROSE = 1,
    PRA_ARC_VARIANT_2_ZOLA_AMELIA = 2,
    PRA_ARC_VARIANT_3_NESTA_SHOSHANA = 3,
    PRA_ARC_VARIANT_4_CHANDRA_PRIYA = 4,
    PRA_ARC_VARIANT_5_MARCUS_JAH_B = 5,
    PRA_ARC_VARIANT_6_KENZO_SHINTO = 6,
    PRA_ARC_VARIANT_7_BHALENDRA_DEV = 7,
    PRA_ARC_VARIANT_8_LITTLE_RAHULA = 8
} PraArcStaffVariantId;

typedef enum PraArcStaffGender {
    PRA_ARC_GENDER_FEMALE = 0,
    PRA_ARC_GENDER_MALE = 1
} PraArcStaffGender;

typedef struct PraArcStaffSpec {
    int32_t variant_id;
    const char *name;
    PraArcStaffGender gender;
    double height_feet;
    bool is_babylon_free;
    double bob_freq_rad_per_ms;
    double bob_amp_px;
    uint32_t primary_hex_rgb;
    uint32_t accent_hex_rgb;
} PraArcStaffSpec;

typedef struct PraArcStaffRenderPose {
    int32_t variant_id;
    double vertical_bob_px;
    double scaled_height_px;
    double scaled_width_px;
    double patrol_clearance_ft;
    bool fits_arcade_alcove;
    bool is_babylon_free;
} PraArcStaffRenderPose;

const PraArcStaffSpec *pra_arc_staff_get_spec(int32_t variant_id);

PraArcStaffRenderPose pra_arc_staff_eval_pose(
    int32_t variant_id,
    double scale,
    double time_ms,
    double alcove_height_ft
);

bool pra_arc_staff_verify_roster_integrity(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ARC_STAFF_ROSTER_PHYSICS_H */

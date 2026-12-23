/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_KIT_STAFF_PATROL_PHYSICS_H
#define PRA_KIT_STAFF_PATROL_PHYSICS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_KIT_COOK_COUNT 8

typedef enum PraKitStaffRole {
    PRA_KIT_ROLE_FEMALE_COOK = 0,
    PRA_KIT_ROLE_GENERAL_STAFF = 1
} PraKitStaffRole;

typedef struct PraKitStaffRenderState {
    double idle_bob_px;
    double dress_width_px;
    double dress_height_px;
    double apron_width_px;
    double apron_height_px;
    uint32_t apron_hex_rgb;
    bool has_rastafarian_headwrap;
    bool is_babylon_free;
    bool north_wall_pipe_safe;
} PraKitStaffRenderState;

PraKitStaffRenderState pra_kit_staff_eval_pose(
    PraKitStaffRole role,
    double scale,
    double time_ms,
    double dist_to_dishwasher_north_wall_ft
);

bool pra_kit_staff_verify_eight_cooks_compliant(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_KIT_STAFF_PATROL_PHYSICS_H */

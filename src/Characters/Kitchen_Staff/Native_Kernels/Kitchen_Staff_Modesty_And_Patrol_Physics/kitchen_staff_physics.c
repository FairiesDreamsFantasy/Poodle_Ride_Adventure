/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "kitchen_staff_physics.h"

#include <math.h>

PraKitStaffRenderState pra_kit_staff_eval_pose(
    PraKitStaffRole role,
    double scale,
    double time_ms,
    double dist_to_dishwasher_north_wall_ft
) {
    PraKitStaffRenderState out = {0.0, 0.0, 0.0, 0.0, 0.0, 0U, false, true, false};
    double s = fmax(0.1, scale);

    if (role == PRA_KIT_ROLE_FEMALE_COOK) {
        out.idle_bob_px = sin(time_ms * 0.005) * 2.0;
        out.dress_width_px = 40.0 * s;
        out.dress_height_px = 50.0 * s;
        out.apron_width_px = 24.0 * s;
        out.apron_height_px = 40.0 * s;
        out.apron_hex_rgb = 0x4B0082U;
        out.has_rastafarian_headwrap = true;
    } else {
        out.idle_bob_px = cos(time_ms * 0.004) * 2.0;
        out.dress_width_px = 30.0 * s;
        out.dress_height_px = 45.0 * s;
        out.apron_width_px = 0.0;
        out.apron_height_px = 0.0;
        out.apron_hex_rgb = 0xFFFFFFU;
        out.has_rastafarian_headwrap = false;
    }

    out.is_babylon_free = true;
    out.north_wall_pipe_safe = (dist_to_dishwasher_north_wall_ft >= 3.0);
    return out;
}

bool pra_kit_staff_verify_eight_cooks_compliant(void) {
    for (int i = 0; i < PRA_KIT_COOK_COUNT; ++i) {
        PraKitStaffRenderState st = pra_kit_staff_eval_pose(
            PRA_KIT_ROLE_FEMALE_COOK,
            1.0,
            (double)i * 125.0,
            4.5
        );
        if (!st.is_babylon_free || !st.has_rastafarian_headwrap || st.apron_hex_rgb != 0x4B0082U) {
            return false;
        }
    }
    return true;
}

/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "arcade_staff_physics.h"

#include <math.h>

static const PraArcStaffSpec PRA_ARC_STAFF_SPECS[PRA_ARC_STAFF_COUNT] = {
    {1, "Althea Rose", PRA_ARC_GENDER_FEMALE, 6.2, true, 0.005, 3.0, 0x4B0082U, 0xFF0055U},
    {2, "Zola Amelia", PRA_ARC_GENDER_FEMALE, 7.5, true, 0.005, 2.5, 0xFF8800U, 0x00CCFFU},
    {3, "Nesta Shoshana", PRA_ARC_GENDER_FEMALE, 5.8, true, 0.005, 2.5, 0x00A86BU, 0xFF2244U},
    {4, "Chandra Priya", PRA_ARC_GENDER_FEMALE, 6.9, true, 0.0045, 2.4, 0xB22222U, 0xFFD700U},
    {5, "Marcus Jah-B", PRA_ARC_GENDER_MALE, 3.0, true, 0.006, 2.0, 0x2E8B57U, 0xFFD700U},
    {6, "Kenzo Shinto", PRA_ARC_GENDER_MALE, 5.5, true, 0.005, 2.2, 0xFFFFFFU, 0xD4AF37U},
    {7, "Bhalendra Dev", PRA_ARC_GENDER_MALE, 8.0, true, 0.004, 3.2, 0xFF9933U, 0xFFD700U},
    {8, "Little Rahula", PRA_ARC_GENDER_MALE, 2.0, true, 0.008, 1.5, 0xA80000U, 0xFFEA00U}
};

const PraArcStaffSpec *pra_arc_staff_get_spec(int32_t variant_id) {
    if (variant_id < 1 || variant_id > PRA_ARC_STAFF_COUNT) {
        return 0;
    }
    return &PRA_ARC_STAFF_SPECS[variant_id - 1];
}

PraArcStaffRenderPose pra_arc_staff_eval_pose(
    int32_t variant_id,
    double scale,
    double time_ms,
    double alcove_height_ft
) {
    PraArcStaffRenderPose out = {0, 0.0, 0.0, 0.0, 0.0, false, false};
    const PraArcStaffSpec *spec = pra_arc_staff_get_spec(variant_id);
    if (!spec) {
        return out;
    }

    double safe_scale = fmax(0.1, scale);
    double phase = time_ms * spec->bob_freq_rad_per_ms;
    double bob = (spec->variant_id == PRA_ARC_VARIANT_8_LITTLE_RAHULA)
        ? cos(phase) * spec->bob_amp_px
        : sin(phase) * spec->bob_amp_px;

    double px_per_ft = 17.5;
    double scaled_h = spec->height_feet * px_per_ft * safe_scale;
    double base_width_ratio = (spec->variant_id == PRA_ARC_VARIANT_8_LITTLE_RAHULA) ? 0.37 : 0.25;
    double scaled_w = scaled_h * base_width_ratio;
    double clearance = fmax(1.5, spec->height_feet * 0.45);

    out.variant_id = spec->variant_id;
    out.vertical_bob_px = bob;
    out.scaled_height_px = scaled_h;
    out.scaled_width_px = scaled_w;
    out.patrol_clearance_ft = clearance;
    out.fits_arcade_alcove = (spec->height_feet + 0.5) <= alcove_height_ft;
    out.is_babylon_free = spec->is_babylon_free;
    return out;
}

bool pra_arc_staff_verify_roster_integrity(void) {
    for (int i = 0; i < PRA_ARC_STAFF_COUNT; ++i) {
        if (!PRA_ARC_STAFF_SPECS[i].is_babylon_free) return false;
        if (PRA_ARC_STAFF_SPECS[i].height_feet < 2.0 || PRA_ARC_STAFF_SPECS[i].height_feet > 8.0) {
            return false;
        }
    }
    return true;
}

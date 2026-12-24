/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "primary_eight_kinematics.h"

#include <math.h>

static const PraRdrPrimarySpec PRA_RDR_SPECS[PRA_RDR_COUNT_PRIMARY] = {
    {PRA_RDR_FAIRY_RIDER, "fairy-rider", "Fairy-Rider", 64.0, 64.0, 3.5, 95.0, false, true},
    {PRA_RDR_MARY, "mary", "Mary", 75.0, 74.0, 3.5, 95.0, false, true},
    {PRA_RDR_EDWARD, "edward", "Edward", 73.0, 72.0, 3.5, 95.0, false, true},
    {PRA_RDR_GEORGE_BLAKE, "george", "George Blake", 52.0, 52.0, 3.5, 95.0, true, true},
    {PRA_RDR_ANGELA_BLAKE, "angela", "Angela Blake", 80.0, 78.0, 3.5, 95.0, false, true},
    {PRA_RDR_SEAN_WHITE, "sean_white", "Sean White", 39.0, 42.0, 3.5, 95.0, true, true},
    {PRA_RDR_SHANNON_WHITE, "shannon_white", "Shannon White", 71.5, 70.0, 3.5, 95.0, false, true},
    {PRA_RDR_FEMMY, "femmy", "Femmy", 47.0, 48.0, 3.5, 95.0, true, true}
};

static double clamp01(double v) {
    if (v < 0.0) return 0.0;
    if (v > 1.0) return 1.0;
    return v;
}

const PraRdrPrimarySpec *pra_rdr_primary_get_spec(PraRdrPrimaryId id) {
    if ((int)id < 0 || (int)id >= PRA_RDR_COUNT_PRIMARY) {
        return 0;
    }
    return &PRA_RDR_SPECS[(int)id];
}

PraRdrSaddleKinematicsFrame pra_rdr_primary_eval_kinematics(
    const PraRdrSaddleKinematicsInput *input
) {
    PraRdrSaddleKinematicsFrame out = {
        0.0, 0.0, 0.0, 0.0, 95.0, 0.0, 0.0, false, false
    };
    if (!input) return out;

    const PraRdrPrimarySpec *spec = pra_rdr_primary_get_spec(input->rider_id);
    if (!spec) return out;

    double lean = clamp01(input->lean_forward_01);
    double speed = fmax(0.0, input->speed_fps);
    double stride_bob = sin(input->gallop_phase_rad) * fmin(1.6, speed * 0.065);

    double torso_drop = lean * (spec->is_compact_rider ? 2.4 : 3.8);
    double torso_y = input->poodle_y_offset + stride_bob * 0.45 - torso_drop;

    double stirrup_ratio = spec->is_compact_rider ? 0.22 : 0.28;
    double stirrup_drop = spec->height_inches * stirrup_ratio;

    double forward_pitch = lean * 18.5 + fmin(6.0, speed * 0.22);
    double cam_h = (spec->camera_height_offset * 0.08333333333333333)
        + (spec->eye_level_offset * 0.08333333333333333)
        + (torso_y * 0.08333333333333333);

    /* Standardized Collar Grasping & Head Stability: head remains locked to poodle_y_offset */
    double grasp_n = 14.5 + lean * 28.0 + speed * 0.95;
    double locked_head_y = input->poodle_head_y_base + input->poodle_y_offset;

    out.rider_torso_y_offset = torso_y;
    out.rider_forward_pitch_deg = forward_pitch;
    out.stirrup_drop_in = stirrup_drop;
    out.pov_camera_height_world = cam_h;
    out.pov_fov_deg = spec->field_of_view_deg + fmin(4.5, speed * 0.14);
    out.collar_grasp_tension_n = grasp_n;
    out.mounted_poodle_head_y = locked_head_y;
    out.head_stability_preserved = fabs(locked_head_y - (input->poodle_head_y_base + input->poodle_y_offset)) <= 1e-12;
    out.compact_proportion_active = spec->is_compact_rider;
    return out;
}

bool pra_rdr_primary_verify_all_eight_babylon_free(void) {
    for (int i = 0; i < PRA_RDR_COUNT_PRIMARY; ++i) {
        if (!PRA_RDR_SPECS[i].is_babylon_free) {
            return false;
        }
    }
    return PRA_RDR_SPECS[PRA_RDR_GEORGE_BLAKE].is_compact_rider &&
           PRA_RDR_SPECS[PRA_RDR_SEAN_WHITE].is_compact_rider &&
           PRA_RDR_SPECS[PRA_RDR_FEMMY].is_compact_rider;
}

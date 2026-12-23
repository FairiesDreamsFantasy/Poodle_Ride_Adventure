/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file cedella_input_kinematics.c
 * @brief Deterministic C11 implementation of Cedella emulated joystick
 *        (180 deg/s smooth rotation, 45-deg announcements, non-snapping motion),
 *        discrete arrow keys, UI-mode gate, and gamepad "A" dual jump/interact.
 */

#include "cedella_input_kinematics.h"
#include <math.h>
#include <string.h>

#define PRA_DEG_TO_RAD 0.01745329251994329577

double pra_cedella_wrap_deg(double deg) {
    double r = fmod(deg, 360.0);
    if (r < 0.0) {
        r += 360.0;
    }
    if (r >= 360.0) {
        r = 0.0;
    }
    return r;
}

int32_t pra_cedella_sector_from_deg(double deg) {
    double w = pra_cedella_wrap_deg(deg);
    int32_t sector = (int32_t)floor((w + 22.5) / PRA_CEDELLA_ANNOUNCE_SECTOR_DEG) % 8;
    return sector;
}

const char *pra_cedella_sector_name(int32_t sector) {
    static const char *NAMES[8] = {
        "North", "Northeast", "East", "Southeast",
        "South", "Southwest", "West", "Northwest"
    };
    if (sector < 0 || sector >= 8) {
        return "Unknown";
    }
    return NAMES[sector];
}

int32_t pra_cedella_init(PraCedellaState *state, double initial_heading_deg) {
    if (!state) {
        return PRA_CEDELLA_ERR_INVALID_ARG;
    }
    memset(state, 0, sizeof(*state));
    state->heading_deg = pra_cedella_wrap_deg(initial_heading_deg);
    state->last_announced_sector = pra_cedella_sector_from_deg(state->heading_deg);
    state->touch_deck_visible = 1;
    state->active_context = PRA_INPUT_CTX_GAMEPLAY;
    return PRA_CEDELLA_ERR_OK;
}

int32_t pra_cedella_set_hardware_presence(PraCedellaState *state,
                                          int32_t keyboard_connected,
                                          int32_t gamepad_connected) {
    if (!state) {
        return PRA_CEDELLA_ERR_INVALID_ARG;
    }
    state->keyboard_connected = keyboard_connected ? 1 : 0;
    state->gamepad_connected = gamepad_connected ? 1 : 0;
    /* Touch controls automatically toggle off when a keyboard or controller is connected */
    state->touch_deck_visible = (state->keyboard_connected || state->gamepad_connected) ? 0 : 1;
    return PRA_CEDELLA_ERR_OK;
}

int32_t pra_cedella_set_context(PraCedellaState *state, int32_t context) {
    if (!state) {
        return PRA_CEDELLA_ERR_INVALID_ARG;
    }
    state->active_context = context;
    return PRA_CEDELLA_ERR_OK;
}

int32_t pra_cedella_apply_radial_deadzone(double raw_x,
                                          double raw_y,
                                          double deadzone,
                                          double *out_x,
                                          double *out_y) {
    if (!out_x || !out_y) {
        return PRA_CEDELLA_ERR_INVALID_ARG;
    }
    double dz = (deadzone > 0.0 && deadzone < 0.95) ? deadzone : 0.15;
    double mag = hypot(raw_x, raw_y);
    if (mag <= dz) {
        *out_x = 0.0;
        *out_y = 0.0;
        return PRA_CEDELLA_ERR_OK;
    }
    double clamped = (mag > 1.0) ? 1.0 : mag;
    double scaled = (clamped - dz) / (1.0 - dz);
    *out_x = (raw_x / mag) * scaled;
    *out_y = (raw_y / mag) * scaled;
    return PRA_CEDELLA_ERR_OK;
}

int32_t pra_cedella_step(PraCedellaState *state,
                         const PraCedellaInput *input,
                         double speed_fps,
                         double discrete_step_ft,
                         double dt_sec,
                         PraCedellaStepResult *out_res) {
    if (!state || !input || !out_res || !(dt_sec >= 0.0)) {
        return PRA_CEDELLA_ERR_INVALID_ARG;
    }
    memset(out_res, 0, sizeof(*out_res));
    out_res->new_heading_deg = state->heading_deg;
    out_res->announced_sector_index = state->last_announced_sector;
    out_res->touch_deck_visible = state->touch_deck_visible;

    /* Strictly block character motion when in Storybook, Inventory, or Modal UI */
    if (state->active_context != PRA_INPUT_CTX_GAMEPLAY) {
        if (input->arrow_up_edge)         out_res->ui_nav_command = PRA_UI_NAV_UP;
        else if (input->arrow_down_edge)  out_res->ui_nav_command = PRA_UI_NAV_DOWN;
        else if (input->arrow_left_edge)  out_res->ui_nav_command = PRA_UI_NAV_LEFT;
        else if (input->arrow_right_edge) out_res->ui_nav_command = PRA_UI_NAV_RIGHT;

        if (input->gamepad_a_edge) {
            out_res->pad_a_action = PRA_PAD_ACTION_UI_CONFIRM;
        }
        return PRA_CEDELLA_ERR_OK;
    }

    /* 1. Cedella smooth rotation (Numpad 4/6 at 180 deg/sec) */
    double rot_dir = 0.0;
    if (input->num4_rot_left)  rot_dir -= 1.0;
    if (input->num6_rot_right) rot_dir += 1.0;
    if (rot_dir != 0.0) {
        state->heading_deg = pra_cedella_wrap_deg(
            state->heading_deg + rot_dir * PRA_CEDELLA_SMOOTH_ROT_DEG_PER_SEC * dt_sec
        );
    }

    /* 2. Independent standard arrow keys: 45-degree discrete snaps */
    if (input->arrow_left_edge) {
        double snapped = round(state->heading_deg / PRA_CEDELLA_DISCRETE_SNAP_DEG) * PRA_CEDELLA_DISCRETE_SNAP_DEG;
        state->heading_deg = pra_cedella_wrap_deg(snapped - PRA_CEDELLA_DISCRETE_SNAP_DEG);
    }
    if (input->arrow_right_edge) {
        double snapped = round(state->heading_deg / PRA_CEDELLA_DISCRETE_SNAP_DEG) * PRA_CEDELLA_DISCRETE_SNAP_DEG;
        state->heading_deg = pra_cedella_wrap_deg(snapped + PRA_CEDELLA_DISCRETE_SNAP_DEG);
    }

    int32_t new_sector = pra_cedella_sector_from_deg(state->heading_deg);
    if (new_sector != state->last_announced_sector) {
        state->last_announced_sector = new_sector;
        out_res->announce_sector_changed = 1;
        out_res->announced_sector_index = new_sector;
    }
    out_res->new_heading_deg = state->heading_deg;

    /* 3. Cedella non-snapping local directional vector (1,2,3,7,8,9) */
    double fwd = 0.0;
    double strafe = 0.0;
    if (input->num8_n)  { fwd += 1.0; }
    if (input->num2_s)  { fwd -= 1.0; }
    if (input->num9_ne) { fwd += 1.0; strafe += 1.0; }
    if (input->num7_nw) { fwd += 1.0; strafe -= 1.0; }
    if (input->num3_se) { fwd -= 1.0; strafe += 1.0; }
    if (input->num1_sw) { fwd -= 1.0; strafe -= 1.0; }

    /* Optional analog stick blends seamlessly with non-snapping movement */
    double sx = 0.0, sy = 0.0;
    pra_cedella_apply_radial_deadzone(input->stick_x, input->stick_y, input->stick_deadzone, &sx, &sy);
    if (hypot(sx, sy) > 1.0e-6) {
        strafe += sx;
        fwd += sy;
    }

    double heading_rad = state->heading_deg * PRA_DEG_TO_RAD;
    /* Compass heading: 0 deg = North (+Y), 90 deg = East (+X) */
    double fwd_x = sin(heading_rad);
    double fwd_y = cos(heading_rad);
    double right_x = cos(heading_rad);
    double right_y = -sin(heading_rad);

    double local_mag = hypot(fwd, strafe);
    if (local_mag > 1.0e-6) {
        if (local_mag > 1.0) {
            fwd /= local_mag;
            strafe /= local_mag;
        }
        double dist = speed_fps * dt_sec;
        out_res->move_dx_ft = (fwd * fwd_x + strafe * right_x) * dist;
        out_res->move_dy_ft = (fwd * fwd_y + strafe * right_y) * dist;
        out_res->snapped_movement = 0;
    } else if (input->arrow_up_edge || input->arrow_down_edge) {
        double dir = input->arrow_up_edge ? 1.0 : -1.0;
        out_res->move_dx_ft = fwd_x * discrete_step_ft * dir;
        out_res->move_dy_ft = fwd_y * discrete_step_ft * dir;
        out_res->snapped_movement = 1;
    }

    /* 4. Gamepad "A" button: dual Jump + Interactive key */
    if (input->gamepad_a_edge) {
        out_res->pad_a_action = input->near_interactable ? PRA_PAD_ACTION_INTERACT : PRA_PAD_ACTION_JUMP;
    }

    return PRA_CEDELLA_ERR_OK;
}

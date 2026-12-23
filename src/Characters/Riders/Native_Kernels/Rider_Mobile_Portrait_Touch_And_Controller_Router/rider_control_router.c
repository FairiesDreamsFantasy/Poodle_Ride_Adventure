/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "rider_control_router.h"

#include <math.h>

static double wrap_360(double deg) {
    double r = fmod(deg, 360.0);
    if (r < 0.0) r += 360.0;
    return r;
}

PraRdrControlRouterOutput pra_rdr_ctrl_route_input(const PraRdrControlRouterInput *input) {
    PraRdrControlRouterOutput out = {
        PRA_RDR_ACT_NONE,
        false,
        false,
        false,
        false,
        0.0
    };
    if (!input) return out;

    bool is_mobile = (input->form_factor == PRA_RDR_FORM_PHONE_PORTRAIT ||
                      input->form_factor == PRA_RDR_FORM_TABLET_PORTRAIT);

    /* Exclusive "Touch Commands" modal button for mobile phones and tablets */
    out.touch_commands_modal_available = is_mobile;

    /* Automatically toggle touchscreen deck off when keyboard or controller connects */
    out.touch_controls_visible = is_mobile && !(input->keyboard_connected || input->controller_connected);

    bool in_ui_overlay = (input->screen_context == PRA_RDR_CTX_STORYBOOK_OR_INVENTORY);
    bool in_play = (input->screen_context == PRA_RDR_CTX_PLAY_AREA);

    if (input->a_button_pressed) {
        if (in_play) {
            out.primary_action = input->interactable_in_range ? PRA_RDR_ACT_INTERACT : PRA_RDR_ACT_JUMP;
        } else {
            out.primary_action = PRA_RDR_ACT_UI_NAVIGATE;
        }
    } else if (input->cedella_numpad_active && in_play) {
        out.primary_action = PRA_RDR_ACT_CEDELLA_SMOOTH_MOVE;
        out.bypass_grid_snapping = true;
        double dt = fmax(0.0, fmin(0.25, input->delta_sec));
        double axis = fmax(-1.0, fmin(1.0, input->numpad_turn_axis));
        out.smooth_yaw_delta_deg = axis * 180.0 * dt;
    } else if (input->arrow_key_pressed) {
        if (in_ui_overlay || !in_play) {
            out.primary_action = PRA_RDR_ACT_UI_NAVIGATE;
            out.arrow_moves_character = false;
        } else {
            out.primary_action = PRA_RDR_ACT_DISCRETE_ARROW_STEP;
            out.arrow_moves_character = true;
        }
    }

    return out;
}

bool pra_rdr_ctrl_should_announce_45deg(double prev_yaw_deg, double next_yaw_deg) {
    int prev_sector = (int)floor(wrap_360(prev_yaw_deg) / 45.0);
    int next_sector = (int)floor(wrap_360(next_yaw_deg) / 45.0);
    return prev_sector != next_sector;
}

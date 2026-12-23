/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_RDR_TOUCH_AND_CONTROLLER_ROUTER_H
#define PRA_RDR_TOUCH_AND_CONTROLLER_ROUTER_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef enum PraRdrInputFormFactor {
    PRA_RDR_FORM_DESKTOP = 0,
    PRA_RDR_FORM_PHONE_PORTRAIT = 1,
    PRA_RDR_FORM_TABLET_PORTRAIT = 2
} PraRdrInputFormFactor;

typedef enum PraRdrUiScreenContext {
    PRA_RDR_CTX_PLAY_AREA = 0,
    PRA_RDR_CTX_RIDER_SELECT = 1,
    PRA_RDR_CTX_POODLE_SELECT = 2,
    PRA_RDR_CTX_STORYBOOK_OR_INVENTORY = 3
} PraRdrUiScreenContext;

typedef enum PraRdrControllerAction {
    PRA_RDR_ACT_NONE = 0,
    PRA_RDR_ACT_JUMP = 1,
    PRA_RDR_ACT_INTERACT = 2,
    PRA_RDR_ACT_UI_NAVIGATE = 3,
    PRA_RDR_ACT_CEDELLA_SMOOTH_MOVE = 4,
    PRA_RDR_ACT_DISCRETE_ARROW_STEP = 5
} PraRdrControllerAction;

typedef struct PraRdrControlRouterInput {
    PraRdrInputFormFactor form_factor;
    PraRdrUiScreenContext screen_context;
    bool keyboard_connected;
    bool controller_connected;
    bool a_button_pressed;
    bool interactable_in_range;
    bool arrow_key_pressed;
    bool cedella_numpad_active;
    double numpad_turn_axis;
    double delta_sec;
} PraRdrControlRouterInput;

typedef struct PraRdrControlRouterOutput {
    PraRdrControllerAction primary_action;
    bool touch_controls_visible;
    bool touch_commands_modal_available;
    bool arrow_moves_character;
    bool bypass_grid_snapping;
    double smooth_yaw_delta_deg;
} PraRdrControlRouterOutput;

PraRdrControlRouterOutput pra_rdr_ctrl_route_input(const PraRdrControlRouterInput *input);

bool pra_rdr_ctrl_should_announce_45deg(double prev_yaw_deg, double next_yaw_deg);

#ifdef __cplusplus
}
#endif

#endif /* PRA_RDR_TOUCH_AND_CONTROLLER_ROUTER_H */

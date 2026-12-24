/* SPDX-License-Identifier: GPL-3.0-or-later */
/**
 * @file cedella_input_kinematics.h
 * @brief Cedella emulated numeric-keypad joystick (180 deg/s smooth rotation,
 *        45-deg announcements, non-snapping movement), independent discrete
 *        arrow keys, UI-mode gate, gamepad "A" dual jump/interact resolver,
 *        and hardware-input touch-deck visibility state machine.
 */

#ifndef PRA_ENGINE_CEDELLA_INPUT_KINEMATICS_H
#define PRA_ENGINE_CEDELLA_INPUT_KINEMATICS_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_CEDELLA_SMOOTH_ROT_DEG_PER_SEC  180.0
#define PRA_CEDELLA_DISCRETE_SNAP_DEG       45.0
#define PRA_CEDELLA_ANNOUNCE_SECTOR_DEG     45.0

#define PRA_INPUT_CTX_GAMEPLAY              0
#define PRA_INPUT_CTX_STORYBOOK_UI          1
#define PRA_INPUT_CTX_INVENTORY_UI          2
#define PRA_INPUT_CTX_MODAL_UI              3

#define PRA_PAD_ACTION_NONE                 0
#define PRA_PAD_ACTION_JUMP                 1
#define PRA_PAD_ACTION_INTERACT             2
#define PRA_PAD_ACTION_UI_CONFIRM           3

#define PRA_UI_NAV_NONE                     0
#define PRA_UI_NAV_UP                       1
#define PRA_UI_NAV_DOWN                     2
#define PRA_UI_NAV_LEFT                     3
#define PRA_UI_NAV_RIGHT                    4

#define PRA_CEDELLA_ERR_OK                  0
#define PRA_CEDELLA_ERR_INVALID_ARG         (-1)

typedef struct PraCedellaState {
    double  heading_deg;
    int32_t last_announced_sector; /* 0..7 (0=N, 1=NE, ..., 7=NW) */
    int32_t keyboard_connected;
    int32_t gamepad_connected;
    int32_t touch_deck_visible;
    int32_t active_context;
} PraCedellaState;

typedef struct PraCedellaInput {
    /* Cedella numeric keypad emulated joystick: 1,2,3,4,6,7,8,9 */
    uint8_t num1_sw;
    uint8_t num2_s;
    uint8_t num3_se;
    uint8_t num4_rot_left;
    uint8_t num6_rot_right;
    uint8_t num7_nw;
    uint8_t num8_n;
    uint8_t num9_ne;

    /* Independent standard arrow keys */
    uint8_t arrow_up_edge;
    uint8_t arrow_down_edge;
    uint8_t arrow_left_edge;
    uint8_t arrow_right_edge;

    /* Gamepad A button & radial stick */
    uint8_t gamepad_a_edge;
    double  stick_x;
    double  stick_y;
    double  stick_deadzone;

    /* World context */
    uint8_t near_interactable;
} PraCedellaInput;

typedef struct PraCedellaStepResult {
    double  new_heading_deg;
    double  move_dx_ft;
    double  move_dy_ft;
    int32_t snapped_movement;
    int32_t announce_sector_changed;
    int32_t announced_sector_index; /* 0..7 */
    int32_t ui_nav_command;
    int32_t pad_a_action;
    int32_t touch_deck_visible;
} PraCedellaStepResult;

int32_t pra_cedella_init(PraCedellaState *state, double initial_heading_deg);
double  pra_cedella_wrap_deg(double deg);
int32_t pra_cedella_sector_from_deg(double deg);
const char *pra_cedella_sector_name(int32_t sector);

int32_t pra_cedella_set_hardware_presence(PraCedellaState *state,
                                          int32_t keyboard_connected,
                                          int32_t gamepad_connected);

int32_t pra_cedella_set_context(PraCedellaState *state, int32_t context);

int32_t pra_cedella_apply_radial_deadzone(double raw_x,
                                          double raw_y,
                                          double deadzone,
                                          double *out_x,
                                          double *out_y);

int32_t pra_cedella_step(PraCedellaState *state,
                         const PraCedellaInput *input,
                         double speed_fps,
                         double discrete_step_ft,
                         double dt_sec,
                         PraCedellaStepResult *out_res);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_CEDELLA_INPUT_KINEMATICS_H */

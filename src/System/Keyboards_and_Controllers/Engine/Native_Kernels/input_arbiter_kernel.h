/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Unified Input Arbiter Kernel (C11 Header)
 * Deterministic lock-free ring buffer, hardware/touch modality hysteresis,
 * and 60 Hz fixed-step input edge-state synthesis.
 */

#ifndef PRA_INPUT_ARBITER_KERNEL_H
#define PRA_INPUT_ARBITER_KERNEL_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_INPUT_RING_CAPACITY 64u
#define PRA_INPUT_RING_MASK (PRA_INPUT_RING_CAPACITY - 1u)
#define PRA_MAX_ACTION_SLOTS 32u
#define PRA_MODALITY_HYSTERESIS_MS 250.0
#define PRA_DISCONNECT_RESTORE_MS 320.0
#define PRA_FIXED_STEP_HZ 60.0
#define PRA_FIXED_STEP_MS (1000.0 / PRA_FIXED_STEP_HZ)

typedef enum pra_input_modality {
    PRA_MODALITY_NONE = 0,
    PRA_MODALITY_KEYBOARD = 1,
    PRA_MODALITY_GAMEPAD = 2,
    PRA_MODALITY_TOUCHSCREEN = 3
} pra_input_modality_t;

typedef enum pra_ui_context {
    PRA_UI_GAMEPLAY = 0,
    PRA_UI_STORYBOOK = 1,
    PRA_UI_INVENTORY = 2,
    PRA_UI_MODAL = 3,
    PRA_UI_PAUSED = 4
} pra_ui_context_t;

typedef enum pra_action_id {
    PRA_ACTION_MOVE_FORWARD = 0,
    PRA_ACTION_MOVE_BACKWARD = 1,
    PRA_ACTION_TURN_LEFT = 2,
    PRA_ACTION_TURN_RIGHT = 3,
    PRA_ACTION_STRAFE_LEFT = 4,
    PRA_ACTION_STRAFE_RIGHT = 5,
    PRA_ACTION_JUMP_OR_INTERACT = 6,
    PRA_ACTION_BARK = 7,
    PRA_ACTION_PET = 8,
    PRA_ACTION_LEAN_FORWARD = 9,
    PRA_ACTION_GRASP_COLLAR = 10,
    PRA_ACTION_GAIT_UP = 11,
    PRA_ACTION_GAIT_DOWN = 12,
    PRA_ACTION_PAUSE_TOGGLE = 13,
    PRA_ACTION_MENU_CONFIRM = 14,
    PRA_ACTION_MENU_CANCEL = 15
} pra_action_id_t;

typedef struct pra_input_event {
    uint64_t timestamp_us;
    uint32_t sequence_id;
    uint16_t action_id;
    uint8_t modality;
    uint8_t pressed;
    float analog_value;
    float axis_x;
    float axis_y;
} pra_input_event_t;

typedef struct pra_input_ring {
    pra_input_event_t slots[PRA_INPUT_RING_CAPACITY];
    uint32_t head;
    uint32_t tail;
    uint32_t dropped_count;
    uint32_t total_pushed;
} pra_input_ring_t;

typedef struct pra_modality_state {
    pra_input_modality_t active_modality;
    bool keyboard_connected;
    bool gamepad_connected;
    bool touch_capable;
    bool touch_deck_visible;
    bool touch_deck_expanded;
    double last_hardware_event_ms;
    double last_touch_event_ms;
    double last_disconnect_ms;
    uint32_t modality_switches;
} pra_modality_state_t;

typedef struct pra_action_frame {
    uint32_t held_mask;
    uint32_t pressed_edge_mask;
    uint32_t released_edge_mask;
    float analog_levels[PRA_MAX_ACTION_SLOTS];
    float move_vector_x;
    float move_vector_y;
    float turn_rate_norm;
    bool gameplay_movement_allowed;
} pra_action_frame_t;

typedef struct pra_input_arbiter {
    pra_input_ring_t ring;
    pra_modality_state_t modality;
    pra_ui_context_t ui_context;
    uint32_t prev_held_mask;
    uint32_t curr_held_mask;
    float curr_analog[PRA_MAX_ACTION_SLOTS];
    float axis_x;
    float axis_y;
    double accumulator_ms;
    uint64_t tick_count;
} pra_input_arbiter_t;

void pra_input_ring_init(pra_input_ring_t *ring);
bool pra_input_ring_push(pra_input_ring_t *ring, const pra_input_event_t *evt);
bool pra_input_ring_pop(pra_input_ring_t *ring, pra_input_event_t *out_evt);
uint32_t pra_input_ring_count(const pra_input_ring_t *ring);

void pra_input_arbiter_init(pra_input_arbiter_t *arbiter, bool touch_capable);
void pra_input_arbiter_set_hardware_presence(
    pra_input_arbiter_t *arbiter,
    bool keyboard_connected,
    bool gamepad_connected,
    double now_ms
);
void pra_input_arbiter_set_ui_context(
    pra_input_arbiter_t *arbiter,
    pra_ui_context_t context
);
bool pra_input_arbiter_enqueue(
    pra_input_arbiter_t *arbiter,
    const pra_input_event_t *evt
);
uint32_t pra_input_arbiter_step(
    pra_input_arbiter_t *arbiter,
    double delta_ms,
    double now_ms,
    pra_action_frame_t *out_frame
);
bool pra_input_arbiter_should_show_touch_controls(
    const pra_input_arbiter_t *arbiter,
    double now_ms
);
void pra_input_arbiter_toggle_touch_deck_expanded(pra_input_arbiter_t *arbiter);

#ifdef __cplusplus
}
#endif

#endif /* PRA_INPUT_ARBITER_KERNEL_H */

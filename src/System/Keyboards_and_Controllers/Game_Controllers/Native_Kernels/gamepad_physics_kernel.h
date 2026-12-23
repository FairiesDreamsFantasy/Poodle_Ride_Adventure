/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Gamepad Physics & Dual-Role 'A' Arbiter Kernel (C11 Header)
 * Scaled radial deadzone, cubic stick response, trigger hysteresis, haptic limiter,
 * and cross-vendor Xbox/Nintendo/PlayStation 'A' (Jump vs. Interact) resolver.
 */

#ifndef PRA_GAMEPAD_PHYSICS_KERNEL_H
#define PRA_GAMEPAD_PHYSICS_KERNEL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_DEFAULT_INNER_DEADZONE 0.14f
#define PRA_DEFAULT_OUTER_SATURATION 0.94f
#define PRA_DEFAULT_CUBIC_BLEND 0.45f
#define PRA_TRIGGER_PRESS_THRESH 0.45f
#define PRA_TRIGGER_RELEASE_THRESH 0.25f
#define PRA_MAX_HAPTIC_DURATION_MS 450.0f
#define PRA_MAX_HAPTIC_INTENSITY 0.85f

typedef enum pra_gamepad_vendor {
    PRA_VENDOR_XBOX = 0,
    PRA_VENDOR_NINTENDO = 1,
    PRA_VENDOR_PLAYSTATION = 2,
    PRA_VENDOR_GENERIC_HID = 3
} pra_gamepad_vendor_t;

typedef enum pra_button_a_resolution {
    PRA_BTN_A_IDLE = 0,
    PRA_BTN_A_JUMP = 1,
    PRA_BTN_A_INTERACT = 2,
    PRA_BTN_A_UI_CONFIRM = 3
} pra_button_a_resolution_t;

typedef struct pra_stick_config {
    float inner_deadzone;
    float outer_saturation;
    float cubic_blend;
} pra_stick_config_t;

typedef struct pra_stick_output {
    float x;
    float y;
    float magnitude;
    float angle_rad;
} pra_stick_output_t;

typedef struct pra_trigger_state {
    bool engaged;
    float filtered_value;
} pra_trigger_state_t;

typedef struct pra_haptic_command {
    float low_freq_motor;
    float high_freq_motor;
    float duration_ms;
    bool throttled;
} pra_haptic_command_t;

typedef struct pra_gamepad_state {
    pra_gamepad_vendor_t vendor;
    pra_stick_config_t left_cfg;
    pra_stick_config_t right_cfg;
    pra_trigger_state_t left_trigger;
    pra_trigger_state_t right_trigger;
    bool prev_primary_a_pressed;
    float haptic_thermal_load;
} pra_gamepad_state_t;

void pra_gamepad_init(pra_gamepad_state_t *state, pra_gamepad_vendor_t vendor);
void pra_gamepad_shape_stick(
    float raw_x,
    float raw_y,
    const pra_stick_config_t *cfg,
    pra_stick_output_t *out
);
bool pra_gamepad_update_trigger(
    pra_trigger_state_t *trig,
    float raw_value,
    float smoothing_alpha
);
bool pra_gamepad_extract_primary_a(
    pra_gamepad_vendor_t vendor,
    uint32_t raw_button_mask
);
pra_button_a_resolution_t pra_gamepad_resolve_button_a(
    pra_gamepad_state_t *state,
    uint32_t raw_button_mask,
    bool ui_modal_active,
    bool interactable_in_range,
    bool grounded
);
void pra_gamepad_shape_haptics(
    pra_gamepad_state_t *state,
    float requested_low,
    float requested_high,
    float requested_duration_ms,
    float dt_sec,
    pra_haptic_command_t *out
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAMEPAD_PHYSICS_KERNEL_H */

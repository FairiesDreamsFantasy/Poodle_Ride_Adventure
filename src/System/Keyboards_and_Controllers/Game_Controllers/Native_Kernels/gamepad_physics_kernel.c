/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Gamepad Physics & Dual-Role 'A' Arbiter Kernel (C11 Implementation)
 */

#include "gamepad_physics_kernel.h"

#include <math.h>
#include <string.h>

static float pra_gp_clampf(float v, float lo, float hi) {
    if (v < lo) {
        return lo;
    }
    if (v > hi) {
        return hi;
    }
    return v;
}

void pra_gamepad_init(pra_gamepad_state_t *state, pra_gamepad_vendor_t vendor) {
    if (!state) {
        return;
    }
    memset(state, 0, sizeof(*state));
    state->vendor = vendor;
    state->left_cfg.inner_deadzone = PRA_DEFAULT_INNER_DEADZONE;
    state->left_cfg.outer_saturation = PRA_DEFAULT_OUTER_SATURATION;
    state->left_cfg.cubic_blend = PRA_DEFAULT_CUBIC_BLEND;
    state->right_cfg.inner_deadzone = PRA_DEFAULT_INNER_DEADZONE;
    state->right_cfg.outer_saturation = PRA_DEFAULT_OUTER_SATURATION;
    state->right_cfg.cubic_blend = 0.55f;
}

void pra_gamepad_shape_stick(
    float raw_x,
    float raw_y,
    const pra_stick_config_t *cfg,
    pra_stick_output_t *out
) {
    if (!out) {
        return;
    }
    float inner = cfg ? pra_gp_clampf(cfg->inner_deadzone, 0.0f, 0.5f) : PRA_DEFAULT_INNER_DEADZONE;
    float outer = cfg ? pra_gp_clampf(cfg->outer_saturation, inner + 0.05f, 1.0f) : PRA_DEFAULT_OUTER_SATURATION;
    float blend = cfg ? pra_gp_clampf(cfg->cubic_blend, 0.0f, 1.0f) : PRA_DEFAULT_CUBIC_BLEND;

    float rx = pra_gp_clampf(raw_x, -1.0f, 1.0f);
    float ry = pra_gp_clampf(raw_y, -1.0f, 1.0f);
    float mag = sqrtf(rx * rx + ry * ry);

    if (mag <= inner || mag < 1e-6f) {
        out->x = 0.0f;
        out->y = 0.0f;
        out->magnitude = 0.0f;
        out->angle_rad = 0.0f;
        return;
    }

    float normalized = (mag - inner) / (outer - inner);
    normalized = pra_gp_clampf(normalized, 0.0f, 1.0f);

    /* Cubic-linear response curve preserves gentle walking precision and brisk gallop. */
    float shaped = (1.0f - blend) * normalized + blend * (normalized * normalized * normalized);
    float inv_mag = 1.0f / mag;

    out->x = rx * inv_mag * shaped;
    out->y = ry * inv_mag * shaped;
    out->magnitude = shaped;
    out->angle_rad = atan2f(out->y, out->x);
}

bool pra_gamepad_update_trigger(
    pra_trigger_state_t *trig,
    float raw_value,
    float smoothing_alpha
) {
    if (!trig) {
        return false;
    }
    float clamped = pra_gp_clampf(raw_value, 0.0f, 1.0f);
    float alpha = pra_gp_clampf(smoothing_alpha, 0.05f, 1.0f);
    trig->filtered_value = trig->filtered_value + alpha * (clamped - trig->filtered_value);

    if (!trig->engaged && trig->filtered_value >= PRA_TRIGGER_PRESS_THRESH) {
        trig->engaged = true;
    } else if (trig->engaged && trig->filtered_value <= PRA_TRIGGER_RELEASE_THRESH) {
        trig->engaged = false;
    }
    return trig->engaged;
}

bool pra_gamepad_extract_primary_a(
    pra_gamepad_vendor_t vendor,
    uint32_t raw_button_mask
) {
    /*
     * W3C Standard Gamepad Mapping:
     * bit 0 = South face button (Xbox 'A', PlayStation Cross, Nintendo 'B')
     * bit 1 = East face button  (Xbox 'B', PlayStation Circle, Nintendo 'A')
     */
    if (vendor == PRA_VENDOR_NINTENDO) {
        /* Nintendo labels East face button 'A', and many Switch browsers report it on bit 1 or bit 0. */
        return ((raw_button_mask & (1u << 1)) != 0u) || ((raw_button_mask & (1u << 0)) != 0u);
    }
    return (raw_button_mask & (1u << 0)) != 0u;
}

pra_button_a_resolution_t pra_gamepad_resolve_button_a(
    pra_gamepad_state_t *state,
    uint32_t raw_button_mask,
    bool ui_modal_active,
    bool interactable_in_range,
    bool grounded
) {
    if (!state) {
        return PRA_BTN_A_IDLE;
    }
    bool curr_a = pra_gamepad_extract_primary_a(state->vendor, raw_button_mask);
    bool rising_edge = curr_a && (!state->prev_primary_a_pressed);
    state->prev_primary_a_pressed = curr_a;

    if (!rising_edge) {
        return PRA_BTN_A_IDLE;
    }
    if (ui_modal_active) {
        return PRA_BTN_A_UI_CONFIRM;
    }
    if (interactable_in_range) {
        return PRA_BTN_A_INTERACT;
    }
    if (grounded) {
        return PRA_BTN_A_JUMP;
    }
    return PRA_BTN_A_IDLE;
}

void pra_gamepad_shape_haptics(
    pra_gamepad_state_t *state,
    float requested_low,
    float requested_high,
    float requested_duration_ms,
    float dt_sec,
    pra_haptic_command_t *out
) {
    if (!state || !out) {
        return;
    }
    float safe_dt = pra_gp_clampf(dt_sec, 0.0f, 1.0f);
    /* Exponential thermal cool-down (tau ~ 2.5 seconds) */
    state->haptic_thermal_load *= expf(-safe_dt / 2.5f);

    float low = pra_gp_clampf(requested_low, 0.0f, PRA_MAX_HAPTIC_INTENSITY);
    float high = pra_gp_clampf(requested_high, 0.0f, PRA_MAX_HAPTIC_INTENSITY);
    float dur = pra_gp_clampf(requested_duration_ms, 0.0f, PRA_MAX_HAPTIC_DURATION_MS);

    bool throttled = false;
    if (state->haptic_thermal_load > 0.75f) {
        float scale = pra_gp_clampf(1.0f - (state->haptic_thermal_load - 0.75f) * 2.5f, 0.2f, 1.0f);
        low *= scale;
        high *= scale;
        throttled = true;
    }

    float pulse_energy = (0.5f * (low + high)) * (dur / 1000.0f);
    state->haptic_thermal_load = pra_gp_clampf(state->haptic_thermal_load + pulse_energy, 0.0f, 1.2f);

    out->low_freq_motor = low;
    out->high_freq_motor = high;
    out->duration_ms = dur;
    out->throttled = throttled;
}

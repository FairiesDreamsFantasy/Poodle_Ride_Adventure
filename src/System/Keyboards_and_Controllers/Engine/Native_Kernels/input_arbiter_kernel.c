/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Unified Input Arbiter Kernel (C11 Implementation)
 * Zero-allocation deterministic ring buffer, modality auto-hide/restore logic,
 * and UI-context movement gating.
 */

#include "input_arbiter_kernel.h"

#include <math.h>
#include <string.h>

static float pra_clampf(float value, float min_v, float max_v) {
    if (value < min_v) {
        return min_v;
    }
    if (value > max_v) {
        return max_v;
    }
    return value;
}

static bool pra_is_movement_action(uint16_t action_id) {
    return action_id == (uint16_t)PRA_ACTION_MOVE_FORWARD ||
           action_id == (uint16_t)PRA_ACTION_MOVE_BACKWARD ||
           action_id == (uint16_t)PRA_ACTION_TURN_LEFT ||
           action_id == (uint16_t)PRA_ACTION_TURN_RIGHT ||
           action_id == (uint16_t)PRA_ACTION_STRAFE_LEFT ||
           action_id == (uint16_t)PRA_ACTION_STRAFE_RIGHT;
}

void pra_input_ring_init(pra_input_ring_t *ring) {
    if (!ring) {
        return;
    }
    memset(ring, 0, sizeof(*ring));
}

uint32_t pra_input_ring_count(const pra_input_ring_t *ring) {
    if (!ring) {
        return 0u;
    }
    return ring->head - ring->tail;
}

bool pra_input_ring_push(pra_input_ring_t *ring, const pra_input_event_t *evt) {
    if (!ring || !evt) {
        return false;
    }
    if (pra_input_ring_count(ring) >= PRA_INPUT_RING_CAPACITY) {
        ring->dropped_count += 1u;
        return false;
    }
    uint32_t slot_index = ring->head & PRA_INPUT_RING_MASK;
    ring->slots[slot_index] = *evt;
    ring->head += 1u;
    ring->total_pushed += 1u;
    return true;
}

bool pra_input_ring_pop(pra_input_ring_t *ring, pra_input_event_t *out_evt) {
    if (!ring || !out_evt) {
        return false;
    }
    if (ring->head == ring->tail) {
        return false;
    }
    uint32_t slot_index = ring->tail & PRA_INPUT_RING_MASK;
    *out_evt = ring->slots[slot_index];
    ring->tail += 1u;
    return true;
}

void pra_input_arbiter_init(pra_input_arbiter_t *arbiter, bool touch_capable) {
    if (!arbiter) {
        return;
    }
    memset(arbiter, 0, sizeof(*arbiter));
    pra_input_ring_init(&arbiter->ring);
    arbiter->modality.touch_capable = touch_capable;
    arbiter->modality.touch_deck_visible = touch_capable;
    arbiter->modality.touch_deck_expanded = false;
    arbiter->modality.active_modality = touch_capable
        ? PRA_MODALITY_TOUCHSCREEN
        : PRA_MODALITY_KEYBOARD;
    arbiter->modality.last_hardware_event_ms = -10000.0;
    arbiter->modality.last_touch_event_ms = -10000.0;
    arbiter->modality.last_disconnect_ms = -10000.0;
    arbiter->ui_context = PRA_UI_GAMEPLAY;
}

void pra_input_arbiter_set_hardware_presence(
    pra_input_arbiter_t *arbiter,
    bool keyboard_connected,
    bool gamepad_connected,
    double now_ms
) {
    if (!arbiter) {
        return;
    }
    bool had_hardware =
        arbiter->modality.keyboard_connected || arbiter->modality.gamepad_connected;
    bool has_hardware = keyboard_connected || gamepad_connected;

    arbiter->modality.keyboard_connected = keyboard_connected;
    arbiter->modality.gamepad_connected = gamepad_connected;

    if (has_hardware) {
        arbiter->modality.touch_deck_visible = false;
        pra_input_modality_t target = gamepad_connected
            ? PRA_MODALITY_GAMEPAD
            : PRA_MODALITY_KEYBOARD;
        if (arbiter->modality.active_modality != target) {
            arbiter->modality.active_modality = target;
            arbiter->modality.modality_switches += 1u;
        }
        arbiter->modality.last_hardware_event_ms = now_ms;
    } else if (had_hardware) {
        arbiter->modality.last_disconnect_ms = now_ms;
        if (arbiter->modality.touch_capable) {
            arbiter->modality.touch_deck_visible = true;
            if (arbiter->modality.active_modality != PRA_MODALITY_TOUCHSCREEN) {
                arbiter->modality.active_modality = PRA_MODALITY_TOUCHSCREEN;
                arbiter->modality.modality_switches += 1u;
            }
        }
    }
}

void pra_input_arbiter_set_ui_context(
    pra_input_arbiter_t *arbiter,
    pra_ui_context_t context
) {
    if (!arbiter) {
        return;
    }
    arbiter->ui_context = context;
    if (context != PRA_UI_GAMEPLAY) {
        /* Clear movement holds immediately so UI navigation never leaks into avatar motion. */
        for (uint16_t a = 0u; a < (uint16_t)PRA_MAX_ACTION_SLOTS; ++a) {
            if (pra_is_movement_action(a)) {
                arbiter->curr_held_mask &= ~(1u << a);
                arbiter->curr_analog[a] = 0.0f;
            }
        }
        arbiter->axis_x = 0.0f;
        arbiter->axis_y = 0.0f;
    }
}

bool pra_input_arbiter_enqueue(
    pra_input_arbiter_t *arbiter,
    const pra_input_event_t *evt
) {
    if (!arbiter || !evt) {
        return false;
    }
    return pra_input_ring_push(&arbiter->ring, evt);
}

bool pra_input_arbiter_should_show_touch_controls(
    const pra_input_arbiter_t *arbiter,
    double now_ms
) {
    if (!arbiter) {
        return false;
    }
    const pra_modality_state_t *m = &arbiter->modality;
    if (!m->touch_capable) {
        return false;
    }
    if (m->keyboard_connected || m->gamepad_connected) {
        return false;
    }
    if ((now_ms - m->last_hardware_event_ms) < PRA_MODALITY_HYSTERESIS_MS) {
        return false;
    }
    if (m->last_disconnect_ms >= 0.0 &&
        (now_ms - m->last_disconnect_ms) < PRA_DISCONNECT_RESTORE_MS &&
        m->last_touch_event_ms < m->last_disconnect_ms) {
        return true;
    }
    return m->touch_deck_visible;
}

void pra_input_arbiter_toggle_touch_deck_expanded(pra_input_arbiter_t *arbiter) {
    if (!arbiter) {
        return;
    }
    arbiter->modality.touch_deck_expanded = !arbiter->modality.touch_deck_expanded;
}

static void pra_apply_event_to_arbiter(
    pra_input_arbiter_t *arbiter,
    const pra_input_event_t *evt,
    double now_ms
) {
    pra_input_modality_t mod = (pra_input_modality_t)evt->modality;
    if (mod == PRA_MODALITY_KEYBOARD || mod == PRA_MODALITY_GAMEPAD) {
        arbiter->modality.last_hardware_event_ms = now_ms;
        arbiter->modality.touch_deck_visible = false;
        if (arbiter->modality.active_modality != mod) {
            arbiter->modality.active_modality = mod;
            arbiter->modality.modality_switches += 1u;
        }
    } else if (mod == PRA_MODALITY_TOUCHSCREEN) {
        arbiter->modality.last_touch_event_ms = now_ms;
        if (!arbiter->modality.keyboard_connected &&
            !arbiter->modality.gamepad_connected &&
            (now_ms - arbiter->modality.last_hardware_event_ms) >= PRA_MODALITY_HYSTERESIS_MS) {
            arbiter->modality.touch_deck_visible = true;
            if (arbiter->modality.active_modality != PRA_MODALITY_TOUCHSCREEN) {
                arbiter->modality.active_modality = PRA_MODALITY_TOUCHSCREEN;
                arbiter->modality.modality_switches += 1u;
            }
        }
    }

    if (evt->action_id < PRA_MAX_ACTION_SLOTS) {
        bool blocked_by_ui =
            (arbiter->ui_context != PRA_UI_GAMEPLAY) &&
            pra_is_movement_action(evt->action_id);
        if (!blocked_by_ui) {
            uint32_t bit = 1u << evt->action_id;
            if (evt->pressed) {
                arbiter->curr_held_mask |= bit;
                arbiter->curr_analog[evt->action_id] =
                    pra_clampf(evt->analog_value > 0.0f ? evt->analog_value : 1.0f, 0.0f, 1.0f);
            } else {
                arbiter->curr_held_mask &= ~bit;
                arbiter->curr_analog[evt->action_id] = 0.0f;
            }
        }
    }

    if (arbiter->ui_context == PRA_UI_GAMEPLAY) {
        arbiter->axis_x = pra_clampf(evt->axis_x, -1.0f, 1.0f);
        arbiter->axis_y = pra_clampf(evt->axis_y, -1.0f, 1.0f);
    }
}

uint32_t pra_input_arbiter_step(
    pra_input_arbiter_t *arbiter,
    double delta_ms,
    double now_ms,
    pra_action_frame_t *out_frame
) {
    if (!arbiter || !out_frame) {
        return 0u;
    }

    pra_input_event_t evt;
    while (pra_input_ring_pop(&arbiter->ring, &evt)) {
        pra_apply_event_to_arbiter(arbiter, &evt, now_ms);
    }

    double clamped_delta = delta_ms < 0.0 ? 0.0 : (delta_ms > 200.0 ? 200.0 : delta_ms);
    arbiter->accumulator_ms += clamped_delta;

    uint32_t steps_executed = 0u;
    while (arbiter->accumulator_ms >= PRA_FIXED_STEP_MS && steps_executed < 8u) {
        arbiter->accumulator_ms -= PRA_FIXED_STEP_MS;
        arbiter->tick_count += 1u;
        steps_executed += 1u;
    }

    uint32_t prev = arbiter->prev_held_mask;
    uint32_t curr = arbiter->curr_held_mask;

    out_frame->held_mask = curr;
    out_frame->pressed_edge_mask = curr & (~prev);
    out_frame->released_edge_mask = (~curr) & prev;
    memcpy(out_frame->analog_levels, arbiter->curr_analog, sizeof(out_frame->analog_levels));

    bool allow_move = (arbiter->ui_context == PRA_UI_GAMEPLAY);
    out_frame->gameplay_movement_allowed = allow_move;

    if (allow_move) {
        float fwd = out_frame->analog_levels[PRA_ACTION_MOVE_FORWARD] -
                    out_frame->analog_levels[PRA_ACTION_MOVE_BACKWARD];
        float strafe = out_frame->analog_levels[PRA_ACTION_STRAFE_RIGHT] -
                       out_frame->analog_levels[PRA_ACTION_STRAFE_LEFT];
        float vx = strafe + arbiter->axis_x;
        float vy = fwd + arbiter->axis_y;
        float mag = sqrtf(vx * vx + vy * vy);
        if (mag > 1.0f) {
            vx /= mag;
            vy /= mag;
        }
        out_frame->move_vector_x = vx;
        out_frame->move_vector_y = vy;
        out_frame->turn_rate_norm = pra_clampf(
            out_frame->analog_levels[PRA_ACTION_TURN_RIGHT] -
            out_frame->analog_levels[PRA_ACTION_TURN_LEFT],
            -1.0f,
            1.0f
        );
    } else {
        out_frame->move_vector_x = 0.0f;
        out_frame->move_vector_y = 0.0f;
        out_frame->turn_rate_norm = 0.0f;
    }

    arbiter->prev_held_mask = curr;
    return steps_executed;
}

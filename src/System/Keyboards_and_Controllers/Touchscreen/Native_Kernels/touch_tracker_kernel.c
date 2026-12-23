/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Multi-Touch Tracker & Scientific Touch-Deck Kernel (C11 Implementation)
 */

#include "touch_tracker_kernel.h"

#include <math.h>
#include <string.h>

static bool pra_point_in_rect(float px, float py, const pra_touch_button_rect_t *r) {
    return (px >= r->x) && (px <= (r->x + r->width)) &&
           (py >= r->y) && (py <= (r->y + r->height));
}

static bool pra_point_in_stick(float px, float py, const pra_thumbstick_zone_t *z) {
    float dx = px - z->center_x;
    float dy = py - z->center_y;
    float hit_r = z->outer_radius_px * 1.25f;
    return (dx * dx + dy * dy) <= (hit_r * hit_r);
}

static int pra_find_slot_by_id(const pra_touch_tracker_t *tracker, int32_t pointer_id) {
    for (uint32_t i = 0u; i < PRA_MAX_TOUCH_SLOTS; ++i) {
        if (tracker->slots[i].active && tracker->slots[i].pointer_id == pointer_id) {
            return (int)i;
        }
    }
    return -1;
}

static int pra_find_free_slot(const pra_touch_tracker_t *tracker) {
    for (uint32_t i = 0u; i < PRA_MAX_TOUCH_SLOTS; ++i) {
        if (!tracker->slots[i].active) {
            return (int)i;
        }
    }
    return -1;
}

void pra_touch_tracker_init(
    pra_touch_tracker_t *tracker,
    pra_thumbstick_zone_t stick_zone
) {
    if (!tracker) {
        return;
    }
    memset(tracker, 0, sizeof(*tracker));
    tracker->stick_zone = stick_zone;
    if (tracker->stick_zone.outer_radius_px < 16.0f) {
        tracker->stick_zone.outer_radius_px = 64.0f;
    }
    if (tracker->stick_zone.inner_deadzone_px < 0.0f) {
        tracker->stick_zone.inner_deadzone_px = 8.0f;
    }
}

void pra_touch_tracker_set_hardware_connected(
    pra_touch_tracker_t *tracker,
    bool connected
) {
    if (!tracker) {
        return;
    }
    tracker->hardware_input_connected = connected;
    if (connected) {
        /* Clear active touch slots when hardware keyboard/controller takes over. */
        memset(tracker->slots, 0, sizeof(tracker->slots));
    }
}

void pra_touch_tracker_set_deck_expanded(
    pra_touch_tracker_t *tracker,
    bool expanded
) {
    if (!tracker) {
        return;
    }
    tracker->deck_expanded = expanded;
}

bool pra_touch_tracker_register_button(
    pra_touch_tracker_t *tracker,
    const pra_touch_button_rect_t *btn
) {
    if (!tracker || !btn || tracker->button_count >= PRA_MAX_DECK_BUTTONS) {
        return false;
    }
    tracker->buttons[tracker->button_count] = *btn;
    tracker->button_count += 1u;
    return true;
}

bool pra_touch_tracker_pointer_down(
    pra_touch_tracker_t *tracker,
    int32_t pointer_id,
    float x,
    float y,
    float contact_radius_px,
    double timestamp_ms
) {
    if (!tracker || tracker->hardware_input_connected) {
        return false;
    }
    int idx = pra_find_slot_by_id(tracker, pointer_id);
    if (idx < 0) {
        idx = pra_find_free_slot(tracker);
    }
    if (idx < 0) {
        return false;
    }

    pra_touch_slot_t *slot = &tracker->slots[idx];
    memset(slot, 0, sizeof(*slot));
    slot->active = true;
    slot->pointer_id = pointer_id;
    slot->start_x = x;
    slot->start_y = y;
    slot->curr_x = x;
    slot->curr_y = y;
    slot->contact_radius_px = contact_radius_px;
    slot->last_timestamp_ms = timestamp_ms;
    slot->palm_rejected = (contact_radius_px > PRA_PALM_REJECT_RADIUS_PX);

    if (slot->palm_rejected) {
        slot->captured_role = PRA_ZONE_NONE;
        return true;
    }

    if (pra_point_in_stick(x, y, &tracker->stick_zone)) {
        slot->captured_role = PRA_ZONE_THUMBSTICK;
        return true;
    }

    for (uint32_t b = 0u; b < tracker->button_count; ++b) {
        const pra_touch_button_rect_t *rect = &tracker->buttons[b];
        if (rect->requires_expanded && !tracker->deck_expanded) {
            continue;
        }
        if (pra_point_in_rect(x, y, rect)) {
            slot->captured_role = rect->role;
            slot->captured_action_id = rect->action_id;
            return true;
        }
    }

    slot->captured_role = PRA_ZONE_NONE;
    return true;
}

bool pra_touch_tracker_pointer_move(
    pra_touch_tracker_t *tracker,
    int32_t pointer_id,
    float x,
    float y,
    float contact_radius_px,
    double timestamp_ms
) {
    if (!tracker || tracker->hardware_input_connected) {
        return false;
    }
    int idx = pra_find_slot_by_id(tracker, pointer_id);
    if (idx < 0) {
        return false;
    }

    pra_touch_slot_t *slot = &tracker->slots[idx];
    double dt_ms = timestamp_ms - slot->last_timestamp_ms;
    if (dt_ms > 0.5) {
        float dt_sec = (float)(dt_ms / 1000.0);
        float inst_vx = (x - slot->curr_x) / dt_sec;
        float inst_vy = (y - slot->curr_y) / dt_sec;
        slot->vel_x_px_s += PRA_TOUCH_VELOCITY_ALPHA * (inst_vx - slot->vel_x_px_s);
        slot->vel_y_px_s += PRA_TOUCH_VELOCITY_ALPHA * (inst_vy - slot->vel_y_px_s);
    }

    slot->curr_x = x;
    slot->curr_y = y;
    slot->contact_radius_px = contact_radius_px;
    slot->last_timestamp_ms = timestamp_ms;
    if (contact_radius_px > PRA_PALM_REJECT_RADIUS_PX) {
        slot->palm_rejected = true;
    }
    return true;
}

bool pra_touch_tracker_pointer_up(
    pra_touch_tracker_t *tracker,
    int32_t pointer_id
) {
    if (!tracker) {
        return false;
    }
    int idx = pra_find_slot_by_id(tracker, pointer_id);
    if (idx < 0) {
        return false;
    }
    memset(&tracker->slots[idx], 0, sizeof(tracker->slots[idx]));
    return true;
}

void pra_touch_tracker_evaluate(
    const pra_touch_tracker_t *tracker,
    pra_touch_deck_frame_t *out_frame
) {
    if (!tracker || !out_frame) {
        return;
    }
    memset(out_frame, 0, sizeof(*out_frame));

    if (tracker->hardware_input_connected) {
        out_frame->suppressed_by_hardware = true;
        return;
    }

    float outer_r = tracker->stick_zone.outer_radius_px;
    float inner_r = tracker->stick_zone.inner_deadzone_px;
    float span_r = (outer_r - inner_r) > 1.0f ? (outer_r - inner_r) : 1.0f;

    for (uint32_t i = 0u; i < PRA_MAX_TOUCH_SLOTS; ++i) {
        const pra_touch_slot_t *slot = &tracker->slots[i];
        if (!slot->active || slot->palm_rejected) {
            continue;
        }
        out_frame->active_finger_count += 1u;

        if (slot->captured_role == PRA_ZONE_THUMBSTICK) {
            float dx = slot->curr_x - tracker->stick_zone.center_x;
            float dy = slot->curr_y - tracker->stick_zone.center_y;
            float dist = sqrtf(dx * dx + dy * dy);
            if (dist > inner_r && dist > 1e-5f) {
                float norm = (dist - inner_r) / span_r;
                if (norm > 1.0f) {
                    norm = 1.0f;
                }
                out_frame->stick_x = (dx / dist) * norm;
                out_frame->stick_y = (dy / dist) * norm;
                out_frame->stick_magnitude = norm;
            }
        } else if (slot->captured_role == PRA_ZONE_ACTION_BUTTON ||
                   slot->captured_role == PRA_ZONE_PAUSE_BUTTON ||
                   slot->captured_role == PRA_ZONE_DECK_TOGGLE) {
            if (slot->captured_action_id < 32u) {
                out_frame->active_button_mask |= (1u << slot->captured_action_id);
            }
        }
    }
}

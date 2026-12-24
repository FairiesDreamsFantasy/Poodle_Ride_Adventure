/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Multi-Touch Tracker & Scientific Touch-Deck Kernel (C11 Header)
 * 10-slot pointer tracking, palm rejection, radial virtual thumbstick solver,
 * EMA velocity filtering, and expandable portrait touch-deck hit-testing.
 */

#ifndef PRA_TOUCH_TRACKER_KERNEL_H
#define PRA_TOUCH_TRACKER_KERNEL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MAX_TOUCH_SLOTS 10u
#define PRA_MAX_DECK_BUTTONS 16u
#define PRA_PALM_REJECT_RADIUS_PX 42.0f
#define PRA_TOUCH_VELOCITY_ALPHA 0.35f

typedef enum pra_touch_zone_role {
    PRA_ZONE_NONE = 0,
    PRA_ZONE_THUMBSTICK = 1,
    PRA_ZONE_ACTION_BUTTON = 2,
    PRA_ZONE_DECK_TOGGLE = 3,
    PRA_ZONE_PAUSE_BUTTON = 4
} pra_touch_zone_role_t;

typedef struct pra_touch_button_rect {
    uint16_t action_id;
    pra_touch_zone_role_t role;
    float x;
    float y;
    float width;
    float height;
    bool requires_expanded;
} pra_touch_button_rect_t;

typedef struct pra_touch_slot {
    bool active;
    bool palm_rejected;
    int32_t pointer_id;
    float start_x;
    float start_y;
    float curr_x;
    float curr_y;
    float vel_x_px_s;
    float vel_y_px_s;
    float contact_radius_px;
    double last_timestamp_ms;
    pra_touch_zone_role_t captured_role;
    uint16_t captured_action_id;
} pra_touch_slot_t;

typedef struct pra_thumbstick_zone {
    float center_x;
    float center_y;
    float outer_radius_px;
    float inner_deadzone_px;
} pra_thumbstick_zone_t;

typedef struct pra_touch_deck_frame {
    float stick_x;
    float stick_y;
    float stick_magnitude;
    uint32_t active_button_mask;
    uint8_t active_finger_count;
    bool suppressed_by_hardware;
} pra_touch_deck_frame_t;

typedef struct pra_touch_tracker {
    pra_touch_slot_t slots[PRA_MAX_TOUCH_SLOTS];
    pra_touch_button_rect_t buttons[PRA_MAX_DECK_BUTTONS];
    uint32_t button_count;
    pra_thumbstick_zone_t stick_zone;
    bool deck_expanded;
    bool hardware_input_connected;
} pra_touch_tracker_t;

void pra_touch_tracker_init(
    pra_touch_tracker_t *tracker,
    pra_thumbstick_zone_t stick_zone
);
void pra_touch_tracker_set_hardware_connected(
    pra_touch_tracker_t *tracker,
    bool connected
);
void pra_touch_tracker_set_deck_expanded(
    pra_touch_tracker_t *tracker,
    bool expanded
);
bool pra_touch_tracker_register_button(
    pra_touch_tracker_t *tracker,
    const pra_touch_button_rect_t *btn
);
bool pra_touch_tracker_pointer_down(
    pra_touch_tracker_t *tracker,
    int32_t pointer_id,
    float x,
    float y,
    float contact_radius_px,
    double timestamp_ms
);
bool pra_touch_tracker_pointer_move(
    pra_touch_tracker_t *tracker,
    int32_t pointer_id,
    float x,
    float y,
    float contact_radius_px,
    double timestamp_ms
);
bool pra_touch_tracker_pointer_up(
    pra_touch_tracker_t *tracker,
    int32_t pointer_id
);
void pra_touch_tracker_evaluate(
    const pra_touch_tracker_t *tracker,
    pra_touch_deck_frame_t *out_frame
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TOUCH_TRACKER_KERNEL_H */

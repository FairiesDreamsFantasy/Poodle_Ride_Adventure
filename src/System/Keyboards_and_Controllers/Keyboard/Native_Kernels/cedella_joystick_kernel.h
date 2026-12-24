/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Cedella Emulated Joystick & Keyboard Kernel (C11 Header)
 * Preserves Cedella numeric keypad continuous 180 deg/sec smooth rotation,
 * 45-degree compass announcements, non-snapping vector motion, and independent
 * Arrow Key 45-degree discrete snap logic with UI-mode isolation.
 */

#ifndef PRA_CEDELLA_JOYSTICK_KERNEL_H
#define PRA_CEDELLA_JOYSTICK_KERNEL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_CEDELLA_SMOOTH_ROT_DEG_PER_SEC 180.0
#define PRA_DISCRETE_TURN_SNAP_DEG 45.0
#define PRA_COMPASS_SECTOR_DEG 45.0
#define PRA_COMPASS_SECTOR_COUNT 8u
#define PRA_COMPASS_HYSTERESIS_DEG 4.0

/* Numeric keypad bitmask (Cedella layout) */
#define PRA_NUMPAD_1_BIT (1u << 0)
#define PRA_NUMPAD_2_BIT (1u << 1)
#define PRA_NUMPAD_3_BIT (1u << 2)
#define PRA_NUMPAD_4_BIT (1u << 3)
#define PRA_NUMPAD_6_BIT (1u << 4)
#define PRA_NUMPAD_7_BIT (1u << 5)
#define PRA_NUMPAD_8_BIT (1u << 6)
#define PRA_NUMPAD_9_BIT (1u << 7)

/* Standard Arrow + WASD bitmask */
#define PRA_KEY_ARROW_UP    (1u << 8)
#define PRA_KEY_ARROW_DOWN  (1u << 9)
#define PRA_KEY_ARROW_LEFT  (1u << 10)
#define PRA_KEY_ARROW_RIGHT (1u << 11)
#define PRA_KEY_W           (1u << 12)
#define PRA_KEY_A           (1u << 13)
#define PRA_KEY_S           (1u << 14)
#define PRA_KEY_D           (1u << 15)

typedef enum pra_compass_sector {
    PRA_COMPASS_N  = 0,
    PRA_COMPASS_NE = 1,
    PRA_COMPASS_E  = 2,
    PRA_COMPASS_SE = 3,
    PRA_COMPASS_S  = 4,
    PRA_COMPASS_SW = 5,
    PRA_COMPASS_W  = 6,
    PRA_COMPASS_NW = 7
} pra_compass_sector_t;

typedef enum pra_ui_nav_intent {
    PRA_UI_NAV_NONE  = 0,
    PRA_UI_NAV_UP    = 1,
    PRA_UI_NAV_DOWN  = 2,
    PRA_UI_NAV_LEFT  = 3,
    PRA_UI_NAV_RIGHT = 4
} pra_ui_nav_intent_t;

typedef struct pra_cedella_state {
    double heading_deg;
    pra_compass_sector_t last_announced_sector;
    uint32_t prev_key_mask;
    uint8_t gait_tier; /* 0..5 */
    bool ui_mode_active;
} pra_cedella_state_t;

typedef struct pra_cedella_step_output {
    double new_heading_deg;
    double world_dx;
    double world_dy;
    bool continuous_non_snapping;
    bool announce_heading;
    pra_compass_sector_t announced_sector;
    pra_ui_nav_intent_t ui_nav_intent;
    uint8_t active_gait_tier;
} pra_cedella_step_output_t;

double pra_cedella_wrap_angle_deg(double angle_deg);
pra_compass_sector_t pra_cedella_sector_from_deg(double angle_deg);
const char *pra_cedella_sector_label(pra_compass_sector_t sector);

void pra_cedella_init(pra_cedella_state_t *state, double initial_heading_deg);
void pra_cedella_set_ui_mode(pra_cedella_state_t *state, bool ui_mode_active);
void pra_cedella_adjust_gait(pra_cedella_state_t *state, int8_t delta_tier);
void pra_cedella_step(
    pra_cedella_state_t *state,
    uint32_t key_mask,
    double dt_sec,
    double base_speed_fps,
    pra_cedella_step_output_t *out
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_CEDELLA_JOYSTICK_KERNEL_H */

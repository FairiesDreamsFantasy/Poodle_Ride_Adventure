/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Cedella Emulated Joystick & Keyboard Kernel (C11 Implementation)
 */

#include "cedella_joystick_kernel.h"

#include <math.h>
#include <string.h>

#ifndef PRA_PI
#define PRA_PI 3.14159265358979323846
#endif

static double pra_deg_to_rad(double deg) {
    return deg * (PRA_PI / 180.0);
}

static double pra_angular_distance_deg(double a_deg, double b_deg) {
    double diff = fmod(a_deg - b_deg + 540.0, 360.0) - 180.0;
    return fabs(diff);
}

double pra_cedella_wrap_angle_deg(double angle_deg) {
    double wrapped = fmod(angle_deg, 360.0);
    if (wrapped < 0.0) {
        wrapped += 360.0;
    }
    if (wrapped >= 360.0) {
        wrapped = 0.0;
    }
    return wrapped;
}

pra_compass_sector_t pra_cedella_sector_from_deg(double angle_deg) {
    double norm = pra_cedella_wrap_angle_deg(angle_deg);
    int idx = (int)floor((norm + 22.5) / PRA_COMPASS_SECTOR_DEG) % (int)PRA_COMPASS_SECTOR_COUNT;
    return (pra_compass_sector_t)idx;
}

const char *pra_cedella_sector_label(pra_compass_sector_t sector) {
    static const char *const kLabels[PRA_COMPASS_SECTOR_COUNT] = {
        "North",
        "Northeast",
        "East",
        "Southeast",
        "South",
        "Southwest",
        "West",
        "Northwest"
    };
    unsigned int idx = (unsigned int)sector;
    if (idx >= PRA_COMPASS_SECTOR_COUNT) {
        return "North";
    }
    return kLabels[idx];
}

void pra_cedella_init(pra_cedella_state_t *state, double initial_heading_deg) {
    if (!state) {
        return;
    }
    memset(state, 0, sizeof(*state));
    state->heading_deg = pra_cedella_wrap_angle_deg(initial_heading_deg);
    state->last_announced_sector = pra_cedella_sector_from_deg(state->heading_deg);
    state->gait_tier = 2u; /* Balanced default trot/walk tier */
    state->ui_mode_active = false;
}

void pra_cedella_set_ui_mode(pra_cedella_state_t *state, bool ui_mode_active) {
    if (!state) {
        return;
    }
    state->ui_mode_active = ui_mode_active;
}

void pra_cedella_adjust_gait(pra_cedella_state_t *state, int8_t delta_tier) {
    if (!state) {
        return;
    }
    int next = (int)state->gait_tier + (int)delta_tier;
    if (next < 0) {
        next = 0;
    } else if (next > 5) {
        next = 5;
    }
    state->gait_tier = (uint8_t)next;
}

void pra_cedella_step(
    pra_cedella_state_t *state,
    uint32_t key_mask,
    double dt_sec,
    double base_speed_fps,
    pra_cedella_step_output_t *out
) {
    if (!state || !out) {
        return;
    }
    memset(out, 0, sizeof(*out));
    out->new_heading_deg = state->heading_deg;
    out->announced_sector = state->last_announced_sector;
    out->active_gait_tier = state->gait_tier;

    uint32_t newly_pressed = key_mask & (~state->prev_key_mask);

    /* UI Mode Lock: Arrow keys navigate Storybook / Inventory UI, never moving poodle. */
    if (state->ui_mode_active) {
        if (newly_pressed & PRA_KEY_ARROW_UP) {
            out->ui_nav_intent = PRA_UI_NAV_UP;
        } else if (newly_pressed & PRA_KEY_ARROW_DOWN) {
            out->ui_nav_intent = PRA_UI_NAV_DOWN;
        } else if (newly_pressed & PRA_KEY_ARROW_LEFT) {
            out->ui_nav_intent = PRA_UI_NAV_LEFT;
        } else if (newly_pressed & PRA_KEY_ARROW_RIGHT) {
            out->ui_nav_intent = PRA_UI_NAV_RIGHT;
        }
        state->prev_key_mask = key_mask;
        return;
    }

    double clamped_dt = dt_sec < 0.0 ? 0.0 : (dt_sec > 0.25 ? 0.25 : dt_sec);
    double safe_speed = base_speed_fps < 0.0 ? 0.0 : base_speed_fps;

    /* 1. Cedella smooth continuous rotation via Numpad 4 / 6 (180 deg/sec) */
    bool numpad_rot_left = (key_mask & PRA_NUMPAD_4_BIT) != 0u;
    bool numpad_rot_right = (key_mask & PRA_NUMPAD_6_BIT) != 0u;
    if (numpad_rot_left != numpad_rot_right) {
        double dir = numpad_rot_right ? 1.0 : -1.0;
        state->heading_deg = pra_cedella_wrap_angle_deg(
            state->heading_deg + dir * PRA_CEDELLA_SMOOTH_ROT_DEG_PER_SEC * clamped_dt
        );
        out->continuous_non_snapping = true;

        /* Announce crossing into a new 45-degree compass sector with boundary hysteresis */
        pra_compass_sector_t candidate = pra_cedella_sector_from_deg(state->heading_deg);
        if (candidate != state->last_announced_sector) {
            double center_deg = (double)candidate * PRA_COMPASS_SECTOR_DEG;
            if (pra_angular_distance_deg(state->heading_deg, center_deg) <=
                (22.5 - PRA_COMPASS_HYSTERESIS_DEG)) {
                state->last_announced_sector = candidate;
                out->announce_heading = true;
                out->announced_sector = candidate;
            }
        }
    }

    /* 2. Independent Arrow Key discrete 45-degree snap turns with immediate announcements */
    bool arrow_left_edge = (newly_pressed & PRA_KEY_ARROW_LEFT) != 0u;
    bool arrow_right_edge = (newly_pressed & PRA_KEY_ARROW_RIGHT) != 0u;
    if (arrow_left_edge != arrow_right_edge) {
        double snap_delta = arrow_right_edge ? PRA_DISCRETE_TURN_SNAP_DEG : -PRA_DISCRETE_TURN_SNAP_DEG;
        double snapped = round((state->heading_deg + snap_delta) / PRA_DISCRETE_TURN_SNAP_DEG) *
                         PRA_DISCRETE_TURN_SNAP_DEG;
        state->heading_deg = pra_cedella_wrap_angle_deg(snapped);
        pra_compass_sector_t sec = pra_cedella_sector_from_deg(state->heading_deg);
        state->last_announced_sector = sec;
        out->announce_heading = true;
        out->announced_sector = sec;
    }

    /* 3. Cedella Emulated Joystick non-snapping movement (Numpad 1,2,3,7,8,9) */
    double local_fwd = 0.0;
    double local_right = 0.0;
    bool used_cedella_move = false;

    if (key_mask & PRA_NUMPAD_8_BIT) { local_fwd += 1.0; used_cedella_move = true; }
    if (key_mask & PRA_NUMPAD_2_BIT) { local_fwd -= 1.0; used_cedella_move = true; }
    if (key_mask & PRA_NUMPAD_7_BIT) { local_fwd += 1.0; local_right -= 1.0; used_cedella_move = true; }
    if (key_mask & PRA_NUMPAD_9_BIT) { local_fwd += 1.0; local_right += 1.0; used_cedella_move = true; }
    if (key_mask & PRA_NUMPAD_1_BIT) { local_fwd -= 1.0; local_right -= 1.0; used_cedella_move = true; }
    if (key_mask & PRA_NUMPAD_3_BIT) { local_fwd -= 1.0; local_right += 1.0; used_cedella_move = true; }

    /* 4. Arrow Up/Down & Arden Denis WASD fallback when Cedella keys idle */
    if (!used_cedella_move) {
        if ((key_mask & PRA_KEY_ARROW_UP) || (key_mask & PRA_KEY_W)) {
            local_fwd += 1.0;
        }
        if ((key_mask & PRA_KEY_ARROW_DOWN) || (key_mask & PRA_KEY_S)) {
            local_fwd -= 1.0;
        }
        if (key_mask & PRA_KEY_D) {
            local_right += 1.0;
        }
        if (key_mask & PRA_KEY_A) {
            local_right -= 1.0;
        }
    } else {
        out->continuous_non_snapping = true;
    }

    double mag = hypot(local_fwd, local_right);
    if (mag > 1e-6) {
        double nf = local_fwd / mag;
        double nr = local_right / mag;
        double rad = pra_deg_to_rad(state->heading_deg);
        /* Heading 0 deg = North (0, -1) in canvas coords; 90 deg = East (+1, 0) */
        double fwd_x = sin(rad);
        double fwd_y = -cos(rad);
        double right_x = cos(rad);
        double right_y = sin(rad);

        double step_dist = safe_speed * clamped_dt;
        out->world_dx = (nf * fwd_x + nr * right_x) * step_dist;
        out->world_dy = (nf * fwd_y + nr * right_y) * step_dist;
    }

    out->new_heading_deg = state->heading_deg;
    state->prev_key_mask = key_mask;
}

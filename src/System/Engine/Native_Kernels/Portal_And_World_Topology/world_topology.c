/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (C11)
 */
#include "world_topology.h"
#include <math.h>
#include <string.h>

static double clamp_d(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

void pra_portal_session_init(pra_portal_session_t *s, int32_t initial_poodle_id) {
    if (!s) return;
    memset(s, 0, sizeof(*s));
    s->current_level = PRA_WORLD_STARTING_LEVEL; /* Level 0: Rasta-Manor */
    s->current_area = PRA_AREA_RASTA_MANOR_FOYER;
    s->active_poodle_id = initial_poodle_id;
    s->saved_prior_poodle_id = -1;
    s->has_auto_switched_for_storybook = 0;
    s->hot_water_valve_on = 1; /* Dishwasher room red valve renders ON */
}

int pra_portal_verify_starting_level(const pra_portal_session_t *s) {
    if (!s) return 0;
    return (s->current_level == PRA_WORLD_STARTING_LEVEL &&
            s->current_area == PRA_AREA_RASTA_MANOR_FOYER) ? 1 : 0;
}

int pra_tarcist_zone_is_valid(const pra_tarcist_zone_t *z) {
    if (!z || !isfinite(z->width_ft) || !isfinite(z->depth_ft)) return 0;
    return (fabs(z->width_ft - PRA_SKY_RAMP_WIDTH_FT) <= PRA_SKY_RAMP_TOLERANCE_FT &&
            z->depth_ft > 0.0) ? 1 : 0;
}

int pra_tarcist_zone_contains(const pra_tarcist_zone_t *z, double x_ft, double y_ft) {
    if (!pra_tarcist_zone_is_valid(z) || !isfinite(x_ft) || !isfinite(y_ft)) return 0;
    double hw = z->width_ft * 0.5;
    double hd = z->depth_ft * 0.5;
    return (x_ft >= z->center_x_ft - hw && x_ft <= z->center_x_ft + hw &&
            y_ft >= z->center_y_ft - hd && y_ft <= z->center_y_ft + hd) ? 1 : 0;
}

int pra_portal_transition_area(pra_portal_session_t *s, pra_world_area_t target_area) {
    if (!s) return -1;
    pra_world_area_t prev = s->current_area;

    if (target_area == PRA_AREA_STORYBOOK_DECISION_ZONE) {
        /* Entering Decision Zone preserves currently ridden poodle */
        s->current_area = target_area;
        return 0;
    }

    if (target_area == PRA_AREA_STORYBOOK_COURSE) {
        /* Entering Story Book Course automatically switches to Dymond Daisy Qin-Reynolds */
        if (!s->has_auto_switched_for_storybook && s->active_poodle_id != PRA_DYMOND_DAISY_ID) {
            s->saved_prior_poodle_id = s->active_poodle_id;
            s->active_poodle_id = PRA_DYMOND_DAISY_ID;
            s->has_auto_switched_for_storybook = 1;
        }
        s->current_area = target_area;
        return 0;
    }

    if (target_area == PRA_AREA_WANDAS_WARP_HOUSE &&
        (prev == PRA_AREA_STORYBOOK_COURSE || prev == PRA_AREA_STORYBOOK_DECISION_ZONE)) {
        /* Exiting Story Book back to WandasWarpHouse restores prior poodle if auto-switched */
        if (s->has_auto_switched_for_storybook && s->saved_prior_poodle_id >= 0) {
            s->active_poodle_id = s->saved_prior_poodle_id;
        }
        s->saved_prior_poodle_id = -1;
        s->has_auto_switched_for_storybook = 0;
        s->current_area = target_area;
        return 0;
    }

    s->current_area = target_area;
    return 0;
}

int pra_storybook_is_night_hour(int32_t hour_24) {
    int32_t h = hour_24 % 24;
    if (h < 0) h += 24;
    /* Night Mode wellness window: 16:00 through 02:59 (16:00 to 03:00) */
    return (h >= PRA_STORYBOOK_NIGHT_START_HOUR || h < PRA_STORYBOOK_NIGHT_END_HOUR) ? 1 : 0;
}

pra_storybook_theme_t pra_storybook_resolve_theme(int32_t hour_24, pra_storybook_theme_t user_day_theme) {
    if (pra_storybook_is_night_hour(hour_24)) {
        return PRA_THEME_NIGHT;
    }
    return (user_day_theme == PRA_THEME_CREAM) ? PRA_THEME_CREAM : PRA_THEME_WHITE;
}

void pra_elevator_init(pra_elevator_state_t *e, int32_t start_floor, int32_t min_floor, int32_t max_floor) {
    if (!e) return;
    memset(e, 0, sizeof(*e));
    if (min_floor > max_floor) {
        int32_t tmp = min_floor;
        min_floor = max_floor;
        max_floor = tmp;
    }
    if (start_floor < min_floor) start_floor = min_floor;
    if (start_floor > max_floor) start_floor = max_floor;
    e->current_floor = start_floor;
    e->target_floor = start_floor;
    e->min_floor = min_floor;
    e->max_floor = max_floor;
    e->phase = PRA_ELEV_IDLE_CLOSED;
}

int pra_elevator_request_floor(pra_elevator_state_t *e, int32_t target_floor) {
    if (!e || target_floor < e->min_floor || target_floor > e->max_floor) return -1;
    e->target_floor = target_floor;
    if (target_floor == e->current_floor) {
        if (e->phase == PRA_ELEV_IDLE_CLOSED || e->phase == PRA_ELEV_CLOSING) {
            e->phase = PRA_ELEV_OPENING;
        }
    } else if (e->phase == PRA_ELEV_IDLE_CLOSED) {
        e->phase = PRA_ELEV_MOVING;
        e->floor_progress = 0.0;
        e->hum_active = 1;
    } else if (e->phase == PRA_ELEV_OPEN || e->phase == PRA_ELEV_OPENING) {
        e->phase = PRA_ELEV_CLOSING;
    }
    return 0;
}

void pra_elevator_step(pra_elevator_state_t *e, double dt_sec) {
    if (!e || !isfinite(dt_sec) || dt_sec <= 0.0) return;
    double dt = clamp_d(dt_sec, 0.0, 0.25);
    e->beep_triggered = 0;

    switch (e->phase) {
        case PRA_ELEV_OPENING:
            e->door_open_ratio += dt * 0.85;
            if (e->door_open_ratio >= 1.0) {
                e->door_open_ratio = 1.0;
                e->phase = PRA_ELEV_OPEN;
                e->phase_timer_sec = 0.0;
                e->beep_triggered = 1;
            }
            break;
        case PRA_ELEV_OPEN:
            e->phase_timer_sec += dt;
            if (e->phase_timer_sec >= 3.5 || e->target_floor != e->current_floor) {
                e->phase = PRA_ELEV_CLOSING;
            }
            break;
        case PRA_ELEV_CLOSING:
            e->door_open_ratio -= dt * 0.85;
            if (e->door_open_ratio <= 0.0) {
                e->door_open_ratio = 0.0;
                if (e->target_floor != e->current_floor) {
                    e->phase = PRA_ELEV_MOVING;
                    e->floor_progress = 0.0;
                    e->hum_active = 1;
                } else {
                    e->phase = PRA_ELEV_IDLE_CLOSED;
                    e->hum_active = 0;
                }
            }
            break;
        case PRA_ELEV_MOVING:
            e->hum_active = 1;
            e->floor_progress += dt * 0.50; /* 2.0 sec per floor */
            if (e->floor_progress >= 1.0) {
                e->floor_progress -= 1.0;
                if (e->target_floor > e->current_floor) e->current_floor++;
                else if (e->target_floor < e->current_floor) e->current_floor--;
                e->beep_triggered = 1;
                if (e->current_floor == e->target_floor) {
                    e->floor_progress = 0.0;
                    e->hum_active = 0;
                    e->phase = PRA_ELEV_OPENING;
                }
            }
            break;
        case PRA_ELEV_IDLE_CLOSED:
        default:
            e->hum_active = 0;
            break;
    }
}

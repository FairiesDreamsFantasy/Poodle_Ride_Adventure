/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (C11 Header)
 */
#ifndef PRA_ENGINE_PORTAL_AND_WORLD_TOPOLOGY_H
#define PRA_ENGINE_PORTAL_AND_WORLD_TOPOLOGY_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_WORLD_STARTING_LEVEL 0
#define PRA_SKY_RAMP_WIDTH_FT 19.5
#define PRA_SKY_RAMP_TOLERANCE_FT 1e-6
#define PRA_STORYBOOK_NIGHT_START_HOUR 16
#define PRA_STORYBOOK_NIGHT_END_HOUR 3
#define PRA_DYMOND_DAISY_ID 2

typedef enum pra_world_area {
    PRA_AREA_RASTA_MANOR_FOYER = 0,
    PRA_AREA_PORTER_MANOR_FOYER = 1,
    PRA_AREA_TEA_ROOM = 2,
    PRA_AREA_DISHWASHER_ROOM = 3,
    PRA_AREA_RUGGED_PLAY_FIELD = 4,
    PRA_AREA_SIMULATED_GARDEN = 5,
    PRA_AREA_WANDAS_WARP_HOUSE = 6,
    PRA_AREA_STORYBOOK_DECISION_ZONE = 7,
    PRA_AREA_STORYBOOK_COURSE = 8,
    PRA_AREA_PIXEL_GARDEN_GALLOP = 9
} pra_world_area_t;

typedef enum pra_elevator_phase {
    PRA_ELEV_IDLE_CLOSED = 0,
    PRA_ELEV_OPENING = 1,
    PRA_ELEV_OPEN = 2,
    PRA_ELEV_CLOSING = 3,
    PRA_ELEV_MOVING = 4
} pra_elevator_phase_t;

typedef enum pra_storybook_theme {
    PRA_THEME_WHITE = 0,
    PRA_THEME_CREAM = 1,
    PRA_THEME_NIGHT = 2
} pra_storybook_theme_t;

typedef struct pra_elevator_state {
    int32_t current_floor;
    int32_t target_floor;
    int32_t min_floor;
    int32_t max_floor;
    pra_elevator_phase_t phase;
    double door_open_ratio;    /* 0.0 closed .. 1.0 fully open */
    double floor_progress;     /* 0.0 .. 1.0 between floors */
    double phase_timer_sec;
    int32_t beep_triggered;
    int32_t hum_active;
} pra_elevator_state_t;

typedef struct pra_portal_session {
    int32_t current_level;
    pra_world_area_t current_area;
    int32_t active_poodle_id;
    int32_t saved_prior_poodle_id;
    int32_t has_auto_switched_for_storybook;
    int32_t hot_water_valve_on;
} pra_portal_session_t;

typedef struct pra_tarcist_zone {
    double center_x_ft;
    double center_y_ft;
    double width_ft;
    double depth_ft;
} pra_tarcist_zone_t;

void pra_portal_session_init(pra_portal_session_t *s, int32_t initial_poodle_id);
int pra_portal_verify_starting_level(const pra_portal_session_t *s);
int pra_tarcist_zone_is_valid(const pra_tarcist_zone_t *z);
int pra_tarcist_zone_contains(const pra_tarcist_zone_t *z, double x_ft, double y_ft);

int pra_portal_transition_area(pra_portal_session_t *s, pra_world_area_t target_area);
int pra_storybook_is_night_hour(int32_t hour_24);
pra_storybook_theme_t pra_storybook_resolve_theme(int32_t hour_24, pra_storybook_theme_t user_day_theme);

void pra_elevator_init(pra_elevator_state_t *e, int32_t start_floor, int32_t min_floor, int32_t max_floor);
int pra_elevator_request_floor(pra_elevator_state_t *e, int32_t target_floor);
void pra_elevator_step(pra_elevator_state_t *e, double dt_sec);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ENGINE_PORTAL_AND_WORLD_TOPOLOGY_H */

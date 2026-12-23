/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (C11 Header)
 * Models the Rasta-Manor Northeast Lobby Elevator (steel doors, trapezoidal
 * floor transit, arrival beep/motor hum audio cues), Dishwasher Room insulated
 * North-wall hot-water pipes & red "ON" supply valve, and Level 0 Rasta-Manor
 * / Porter-Manor zone & 19.5 ft Sky Ramp structural invariants.
 */
#ifndef PRA_AI_MANOR_FACILITY_H
#define PRA_AI_MANOR_FACILITY_H

#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_MANOR_START_LEVEL_ID       0
#define PRA_AI_MANOR_SKY_RAMP_WIDTH_FT    19.5
#define PRA_AI_MANOR_ELEVATOR_MIN_FLOOR   0
#define PRA_AI_MANOR_ELEVATOR_MAX_FLOOR   5
#define PRA_AI_MANOR_FLOOR_HEIGHT_FT      14.0
#define PRA_AI_MANOR_MAX_DISHWASHERS      8u

typedef enum {
    PRA_AI_MANOR_ELEV_IDLE_CLOSED = 0,
    PRA_AI_MANOR_ELEV_OPENING     = 1,
    PRA_AI_MANOR_ELEV_OPEN_HOLD   = 2,
    PRA_AI_MANOR_ELEV_CLOSING     = 3,
    PRA_AI_MANOR_ELEV_MOVING      = 4
} pra_ai_manor_elev_state_t;

typedef enum {
    PRA_AI_MANOR_ZONE_FOYER              = 0,
    PRA_AI_MANOR_ZONE_SKY_RAMP           = 1,
    PRA_AI_MANOR_ZONE_DISHWASHER_ROOM    = 2,
    PRA_AI_MANOR_ZONE_TEA_ROOM           = 3,
    PRA_AI_MANOR_ZONE_RUGGED_PLAY_FIELD  = 4,
    PRA_AI_MANOR_ZONE_SIMULATED_GARDEN   = 5,
    PRA_AI_MANOR_ZONE_LOBBY_ELEVATOR     = 6
} pra_ai_manor_zone_t;

typedef struct {
    pra_ai_manor_elev_state_t state;
    int32_t                   current_floor;
    int32_t                   target_floor;
    double                    altitude_ft;
    double                    velocity_ft_s;
    double                    door_open_ratio;   /* 0.0 = closed, 1.0 = fully open */
    double                    hold_timer_sec;
    int32_t                   emit_floor_beep;
    double                    beep_freq_hz;
    double                    motor_hum_gain;
    double                    motor_hum_freq_hz;
} pra_ai_manor_elevator_t;

typedef struct {
    uint8_t  red_valve_on;            /* 1 = "ON", 0 = "OFF" */
    double   supply_temp_c;           /* Nominal ~60 C hot water supply */
    double   ambient_temp_c;          /* Nominal ~21 C dishwasher room */
    double   pipe_length_ft;          /* North wall insulated run length */
    double   insulation_r_value;      /* Thermal resistance (higher = less loss) */
    uint32_t active_dishwashers;
    double   supply_pressure_psi;
} pra_ai_manor_plumbing_cfg_t;

typedef struct {
    int32_t valve_renders_on;
    double  delivered_temp_c;
    double  thermal_loss_c;
    double  flow_per_unit_gpm;
    double  total_flow_gpm;
    int32_t pressure_safe;
    int32_t thermal_efficient;
} pra_ai_manor_plumbing_report_t;

typedef struct {
    int32_t starting_level_is_zero;
    int32_t sky_ramp_exact_width;
    int32_t elevator_in_ne_quadrant;
    int32_t dishwasher_valve_on;
    int32_t all_protected_crafts_valid;
} pra_ai_manor_integrity_t;

void    pra_ai_manor_elevator_init(pra_ai_manor_elevator_t *elev, int32_t initial_floor);
int32_t pra_ai_manor_elevator_call(pra_ai_manor_elevator_t *elev, int32_t requested_floor);
void    pra_ai_manor_elevator_step(pra_ai_manor_elevator_t *elev, double dt_sec);
int32_t pra_ai_manor_elevator_is_ne_corner(double x_ft, double y_ft, double lobby_w_ft, double lobby_h_ft);
pra_ai_manor_plumbing_report_t pra_ai_manor_evaluate_dishwasher_pipes(
    const pra_ai_manor_plumbing_cfg_t *cfg
);
int32_t pra_ai_manor_zone_is_outdoor(pra_ai_manor_zone_t zone);
pra_ai_manor_integrity_t pra_ai_manor_audit_level0_structures(
    int32_t configured_start_level,
    double  sky_ramp_width_ft,
    double  elevator_x_ft,
    double  elevator_y_ft,
    double  lobby_w_ft,
    double  lobby_h_ft,
    uint8_t dishwasher_red_valve_on
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_MANOR_FACILITY_H */

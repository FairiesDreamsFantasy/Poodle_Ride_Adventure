/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PDL_UTILITY_ACOUSTICS_H
#define PRA_PDL_UTILITY_ACOUSTICS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PDL_UTIL_ELEVATOR_NE_X_FT 240.0
#define PRA_PDL_UTIL_ELEVATOR_NE_Y_FT 60.0
#define PRA_PDL_UTIL_SKY_RAMP_WIDTH_FT 19.5
#define PRA_PDL_UTIL_MAX_DOORS_APERTURE_FT 6.5

typedef enum PraPdlElevatorPhase {
    PRA_PDL_ELEV_IDLE_CLOSED = 0,
    PRA_PDL_ELEV_DOORS_OPENING = 1,
    PRA_PDL_ELEV_HOLD_OPEN = 2,
    PRA_PDL_ELEV_DOORS_CLOSING = 3,
    PRA_PDL_ELEV_TRAVEL_ASCENDING = 4,
    PRA_PDL_ELEV_TRAVEL_DESCENDING = 5
} PraPdlElevatorPhase;

typedef enum PraPdlHotWaterValveState {
    PRA_PDL_VALVE_OFF = 0,
    PRA_PDL_VALVE_ON = 1
} PraPdlHotWaterValveState;

typedef struct PraPdlElevatorAcousticParams {
    PraPdlElevatorPhase phase;
    int32_t current_floor;
    int32_t target_floor;
    double door_progress_01;
    double motion_progress_01;
    double poodle_mass_kg;
    double distance_from_ne_ft;
} PraPdlElevatorAcousticParams;

typedef struct PraPdlElevatorAcousticFrame {
    double aperture_ft;
    double left_leaf_offset_ft;
    double right_leaf_offset_ft;
    double beep_freq_hz;
    double beep_gain;
    double hum_base_hz;
    double hum_harmonic_hz;
    double hum_gain;
    double cabin_floor_load_n;
    bool steel_doors_locked;
    bool level0_origin_preserved;
} PraPdlElevatorAcousticFrame;

typedef struct PraPdlDishwasherPipeState {
    PraPdlHotWaterValveState hot_water_valve;
    double pipe_insulation_k;
    double ambient_temp_c;
    double supply_temp_c;
    double flow_rate_lpm;
    int32_t active_washers_north_wall;
    double distance_to_north_wall_ft;
} PraPdlDishwasherPipeState;

typedef struct PraPdlDishwasherAcousticOutput {
    double effective_water_temp_c;
    double pipe_heat_loss_w;
    double wash_rumble_hz;
    double wash_spl_db;
    double valve_badge_on_flag;
    double poodle_ear_attenuation;
    bool north_wall_clearance_safe;
    bool sky_ramp_width_preserved;
} PraPdlDishwasherAcousticOutput;

PraPdlElevatorAcousticFrame pra_pdl_util_eval_elevator(const PraPdlElevatorAcousticParams *params);

PraPdlDishwasherAcousticOutput pra_pdl_util_eval_dishwasher_pipes(
    const PraPdlDishwasherPipeState *state
);

bool pra_pdl_util_verify_level0_invariants(
    int32_t starting_level_id,
    double sky_ramp_width_ft,
    PraPdlHotWaterValveState default_valve
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PDL_UTILITY_ACOUSTICS_H */

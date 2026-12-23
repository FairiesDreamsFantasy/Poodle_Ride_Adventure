/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "utility_acoustics.h"

#include <math.h>

static double clamp01(double v) {
    if (v < 0.0) return 0.0;
    if (v > 1.0) return 1.0;
    return v;
}

static double smoothstep01(double t) {
    double x = clamp01(t);
    return x * x * (3.0 - 2.0 * x);
}

static double inverse_square_attenuation(double dist_ft) {
    double d = fmax(2.0, dist_ft);
    return fmin(1.0, 16.0 / (d * d));
}

PraPdlElevatorAcousticFrame pra_pdl_util_eval_elevator(const PraPdlElevatorAcousticParams *params) {
    PraPdlElevatorAcousticFrame out = {
        0.0, 0.0, 0.0, 0.0, 0.0, 60.0, 120.0, 0.0, 0.0, true, true
    };
    if (!params) return out;

    double door_t = smoothstep01(params->door_progress_01);
    double motion_t = clamp01(params->motion_progress_01);
    double prox = inverse_square_attenuation(params->distance_from_ne_ft);

    bool in_travel = (params->phase == PRA_PDL_ELEV_TRAVEL_ASCENDING ||
                      params->phase == PRA_PDL_ELEV_TRAVEL_DESCENDING);

    double aperture = 0.0;
    if (!in_travel) {
        if (params->phase == PRA_PDL_ELEV_DOORS_OPENING) {
            aperture = PRA_PDL_UTIL_MAX_DOORS_APERTURE_FT * door_t;
        } else if (params->phase == PRA_PDL_ELEV_HOLD_OPEN) {
            aperture = PRA_PDL_UTIL_MAX_DOORS_APERTURE_FT;
        } else if (params->phase == PRA_PDL_ELEV_DOORS_CLOSING) {
            aperture = PRA_PDL_UTIL_MAX_DOORS_APERTURE_FT * (1.0 - door_t);
        }
    }

    double half_ap = aperture * 0.5;
    out.aperture_ft = aperture;
    out.left_leaf_offset_ft = -half_ap;
    out.right_leaf_offset_ft = half_ap;
    out.steel_doors_locked = in_travel || (params->phase == PRA_PDL_ELEV_IDLE_CLOSED);

    double beep_freq = 0.0;
    double beep_gain = 0.0;
    if (params->phase == PRA_PDL_ELEV_DOORS_OPENING && params->door_progress_01 < 0.35) {
        double floor_step = (double)(params->current_floor >= 0 ? params->current_floor : 0);
        beep_freq = 880.0 + floor_step * 110.0;
        beep_gain = 0.32 * prox * (1.0 - (params->door_progress_01 / 0.35));
    } else if (params->phase == PRA_PDL_ELEV_DOORS_CLOSING && params->door_progress_01 < 0.25) {
        beep_freq = 660.0;
        beep_gain = 0.24 * prox * (1.0 - (params->door_progress_01 / 0.25));
    }
    out.beep_freq_hz = beep_freq;
    out.beep_gain = beep_gain;

    double motor_env = in_travel ? sin(3.14159265358979323846 * motion_t) : 0.12;
    out.hum_base_hz = (params->phase == PRA_PDL_ELEV_TRAVEL_ASCENDING) ? 62.5 : 58.0;
    out.hum_harmonic_hz = out.hum_base_hz * 2.0;
    out.hum_gain = (0.08 + 0.26 * motor_env) * prox;

    double mass = fmax(2.0, params->poodle_mass_kg);
    double accel_g = in_travel ? (9.80665 + 0.85 * sin(3.14159265358979323846 * motion_t)) : 9.80665;
    out.cabin_floor_load_n = mass * accel_g;
    out.level0_origin_preserved = (params->current_floor >= 0);
    return out;
}

PraPdlDishwasherAcousticOutput pra_pdl_util_eval_dishwasher_pipes(
    const PraPdlDishwasherPipeState *state
) {
    PraPdlDishwasherAcousticOutput out = {
        22.0, 0.0, 0.0, 0.0, 0.0, 1.0, false, false
    };
    if (!state) return out;

    bool valve_on = (state->hot_water_valve == PRA_PDL_VALVE_ON);
    double insul = fmax(0.05, state->pipe_insulation_k);
    double amb = state->ambient_temp_c;
    double sup = valve_on ? fmax(amb, state->supply_temp_c) : amb;

    double delta_t = fmax(0.0, sup - amb);
    double heat_loss = (delta_t * insul * 14.2);
    double effective_t = valve_on ? fmax(amb, sup - heat_loss * 0.018) : amb;

    int32_t washers = state->active_washers_north_wall;
    if (washers < 0) washers = 0;
    if (washers > 8) washers = 8;

    double flow = valve_on ? fmax(0.0, state->flow_rate_lpm) : 0.0;
    double prox = inverse_square_attenuation(state->distance_to_north_wall_ft);
    double spl = (washers > 0 && valve_on)
        ? (38.0 + 6.5 * log1p((double)washers * fmax(1.0, flow))) * (0.4 + 0.6 * prox)
        : 24.0 * prox;

    out.effective_water_temp_c = effective_t;
    out.pipe_heat_loss_w = heat_loss;
    out.wash_rumble_hz = (washers > 0 && valve_on) ? (96.0 + 8.0 * (double)washers) : 0.0;
    out.wash_spl_db = spl;
    out.valve_badge_on_flag = valve_on ? 1.0 : 0.0;
    out.poodle_ear_attenuation = clamp01(1.0 - (spl / 115.0) * 0.35);
    out.north_wall_clearance_safe = (state->distance_to_north_wall_ft >= 3.0);
    out.sky_ramp_width_preserved = true;
    return out;
}

bool pra_pdl_util_verify_level0_invariants(
    int32_t starting_level_id,
    double sky_ramp_width_ft,
    PraPdlHotWaterValveState default_valve
) {
    bool level0_ok = (starting_level_id == 0);
    bool sky_ramp_ok = fabs(sky_ramp_width_ft - PRA_PDL_UTIL_SKY_RAMP_WIDTH_FT) <= 1e-6;
    bool valve_ok = (default_valve == PRA_PDL_VALVE_ON);
    return level0_ok && sky_ramp_ok && valve_ok;
}

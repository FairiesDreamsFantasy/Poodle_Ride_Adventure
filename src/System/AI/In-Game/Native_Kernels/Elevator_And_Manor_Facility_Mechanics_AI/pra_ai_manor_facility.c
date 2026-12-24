/* SPDX-License-Identifier: GPL-3.0-or-later */
/*
 * Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (C11)
 * Implements the Northeast Lobby Elevator steel-door FSM, smooth floor transit
 * kinematics, floor-beep & motor-hum synthesis telemetry, North-wall insulated
 * dishwasher hot-water pipe thermal dissipation, and Level 0 Rasta-Manor audits.
 */
#include "pra_ai_manor_facility.h"
#include <math.h>
#include <string.h>

static int32_t pra_manor_clamp_floor(int32_t f) {
    if (f < PRA_AI_MANOR_ELEVATOR_MIN_FLOOR) return PRA_AI_MANOR_ELEVATOR_MIN_FLOOR;
    if (f > PRA_AI_MANOR_ELEVATOR_MAX_FLOOR) return PRA_AI_MANOR_ELEVATOR_MAX_FLOOR;
    return f;
}

void pra_ai_manor_elevator_init(pra_ai_manor_elevator_t *elev, int32_t initial_floor) {
    if (!elev) {
        return;
    }
    int32_t f = pra_manor_clamp_floor(initial_floor);
    memset(elev, 0, sizeof(*elev));
    elev->state = PRA_AI_MANOR_ELEV_IDLE_CLOSED;
    elev->current_floor = f;
    elev->target_floor = f;
    elev->altitude_ft = (double)f * PRA_AI_MANOR_FLOOR_HEIGHT_FT;
    elev->velocity_ft_s = 0.0;
    elev->door_open_ratio = 0.0;
    elev->hold_timer_sec = 0.0;
    elev->emit_floor_beep = 0;
    elev->beep_freq_hz = 880.0 + 55.0 * (double)f;
    elev->motor_hum_gain = 0.0;
    elev->motor_hum_freq_hz = 60.0;
}

int32_t pra_ai_manor_elevator_call(pra_ai_manor_elevator_t *elev, int32_t requested_floor) {
    if (!elev) {
        return -1;
    }
    if (requested_floor < PRA_AI_MANOR_ELEVATOR_MIN_FLOOR ||
        requested_floor > PRA_AI_MANOR_ELEVATOR_MAX_FLOOR) {
        return -2;
    }
    elev->target_floor = requested_floor;
    if (elev->current_floor == requested_floor &&
        (elev->state == PRA_AI_MANOR_ELEV_IDLE_CLOSED || elev->state == PRA_AI_MANOR_ELEV_CLOSING)) {
        elev->state = PRA_AI_MANOR_ELEV_OPENING;
        return 0;
    }
    if (elev->current_floor != requested_floor) {
        if (elev->state == PRA_AI_MANOR_ELEV_OPEN_HOLD || elev->state == PRA_AI_MANOR_ELEV_OPENING) {
            elev->state = PRA_AI_MANOR_ELEV_CLOSING;
        } else if (elev->state == PRA_AI_MANOR_ELEV_IDLE_CLOSED) {
            elev->state = PRA_AI_MANOR_ELEV_MOVING;
        }
    }
    return 0;
}

void pra_ai_manor_elevator_step(pra_ai_manor_elevator_t *elev, double dt_sec) {
    if (!elev || dt_sec <= 0.0) {
        return;
    }
    const double door_speed = 0.85;       /* Full open/close in ~1.18 s */
    const double hold_duration = 3.5;     /* Steel doors hold open 3.5 s */
    const double max_speed_ft_s = 10.5;   /* Smooth elevator travel velocity */
    const double accel_ft_s2 = 14.0;      /* Comfortable acceleration */

    elev->emit_floor_beep = 0;

    switch (elev->state) {
        case PRA_AI_MANOR_ELEV_IDLE_CLOSED:
            elev->velocity_ft_s = 0.0;
            elev->motor_hum_gain = 0.0;
            if (elev->target_floor != elev->current_floor) {
                elev->state = PRA_AI_MANOR_ELEV_MOVING;
            }
            break;

        case PRA_AI_MANOR_ELEV_OPENING:
            elev->velocity_ft_s = 0.0;
            elev->motor_hum_gain = 0.08;
            elev->motor_hum_freq_hz = 92.0;
            elev->door_open_ratio += door_speed * dt_sec;
            if (elev->door_open_ratio >= 1.0) {
                elev->door_open_ratio = 1.0;
                elev->hold_timer_sec = hold_duration;
                elev->state = PRA_AI_MANOR_ELEV_OPEN_HOLD;
                elev->motor_hum_gain = 0.0;
            }
            break;

        case PRA_AI_MANOR_ELEV_OPEN_HOLD:
            elev->velocity_ft_s = 0.0;
            elev->motor_hum_gain = 0.0;
            elev->hold_timer_sec -= dt_sec;
            if (elev->hold_timer_sec <= 0.0 || elev->target_floor != elev->current_floor) {
                elev->hold_timer_sec = 0.0;
                elev->state = PRA_AI_MANOR_ELEV_CLOSING;
            }
            break;

        case PRA_AI_MANOR_ELEV_CLOSING:
            elev->velocity_ft_s = 0.0;
            elev->motor_hum_gain = 0.08;
            elev->motor_hum_freq_hz = 86.0;
            elev->door_open_ratio -= door_speed * dt_sec;
            if (elev->door_open_ratio <= 0.0) {
                elev->door_open_ratio = 0.0;
                elev->motor_hum_gain = 0.0;
                if (elev->target_floor != elev->current_floor) {
                    elev->state = PRA_AI_MANOR_ELEV_MOVING;
                } else {
                    elev->state = PRA_AI_MANOR_ELEV_IDLE_CLOSED;
                }
            }
            break;

        case PRA_AI_MANOR_ELEV_MOVING: {
            double target_alt = (double)elev->target_floor * PRA_AI_MANOR_FLOOR_HEIGHT_FT;
            double delta = target_alt - elev->altitude_ft;
            double dist = fabs(delta);
            double dir = (delta >= 0.0) ? 1.0 : -1.0;

            /* Braking distance for trapezoidal profile: v^2 / (2a) */
            double speed = fabs(elev->velocity_ft_s);
            double brake_dist = (speed * speed) / (2.0 * accel_ft_s2);
            if (dist <= brake_dist + 0.25) {
                speed -= accel_ft_s2 * dt_sec;
                if (speed < 1.2) {
                    speed = 1.2;
                }
            } else {
                speed += accel_ft_s2 * dt_sec;
                if (speed > max_speed_ft_s) {
                    speed = max_speed_ft_s;
                }
            }

            double step_ft = speed * dt_sec;
            int32_t prev_floor_idx = (int32_t)llround(elev->altitude_ft / PRA_AI_MANOR_FLOOR_HEIGHT_FT);
            if (step_ft >= dist) {
                elev->altitude_ft = target_alt;
                elev->velocity_ft_s = 0.0;
                elev->current_floor = elev->target_floor;
                elev->emit_floor_beep = 1;
                elev->beep_freq_hz = 880.0 + 55.0 * (double)elev->current_floor;
                elev->motor_hum_gain = 0.0;
                elev->state = PRA_AI_MANOR_ELEV_OPENING;
            } else {
                elev->altitude_ft += dir * step_ft;
                elev->velocity_ft_s = dir * speed;
                int32_t new_floor_idx = (int32_t)llround(elev->altitude_ft / PRA_AI_MANOR_FLOOR_HEIGHT_FT);
                if (new_floor_idx != prev_floor_idx) {
                    elev->current_floor = pra_manor_clamp_floor(new_floor_idx);
                    elev->emit_floor_beep = 1;
                    elev->beep_freq_hz = 740.0 + 45.0 * (double)elev->current_floor;
                }
                elev->motor_hum_gain = 0.14 + 0.12 * (speed / max_speed_ft_s);
                elev->motor_hum_freq_hz = 58.0 + 24.0 * (speed / max_speed_ft_s);
            }
            break;
        }
    }
}

int32_t pra_ai_manor_elevator_is_ne_corner(double x_ft, double y_ft, double lobby_w_ft, double lobby_h_ft) {
    if (lobby_w_ft <= 0.0 || lobby_h_ft <= 0.0) {
        return 0;
    }
    /* Northeast corner: East >= 65% of lobby width, North <= 35% of lobby height */
    return (x_ft >= 0.65 * lobby_w_ft && x_ft <= lobby_w_ft &&
            y_ft >= 0.0 && y_ft <= 0.35 * lobby_h_ft) ? 1 : 0;
}

pra_ai_manor_plumbing_report_t pra_ai_manor_evaluate_dishwasher_pipes(
    const pra_ai_manor_plumbing_cfg_t *cfg
) {
    pra_ai_manor_plumbing_report_t rep;
    memset(&rep, 0, sizeof(rep));
    if (!cfg) {
        return rep;
    }
    rep.valve_renders_on = cfg->red_valve_on ? 1 : 0;
    uint32_t units = (cfg->active_dishwashers > PRA_AI_MANOR_MAX_DISHWASHERS)
        ? PRA_AI_MANOR_MAX_DISHWASHERS
        : cfg->active_dishwashers;

    if (!cfg->red_valve_on) {
        rep.delivered_temp_c = cfg->ambient_temp_c;
        rep.thermal_loss_c = 0.0;
        rep.flow_per_unit_gpm = 0.0;
        rep.total_flow_gpm = 0.0;
        rep.pressure_safe = 1;
        rep.thermal_efficient = 0;
        return rep;
    }

    double r_val = (cfg->insulation_r_value < 0.5) ? 0.5 : cfg->insulation_r_value;
    double len_ft = (cfg->pipe_length_ft < 0.0) ? 0.0 : cfg->pipe_length_ft;
    double pressure = (cfg->supply_pressure_psi < 0.0) ? 0.0 : cfg->supply_pressure_psi;

    /* Exponential thermal attenuation along insulated North-wall hot-water pipes */
    double decay_k = 0.028 / r_val;
    double delta_t = cfg->supply_temp_c - cfg->ambient_temp_c;
    double delivered = cfg->ambient_temp_c + delta_t * exp(-decay_k * len_ft);
    rep.delivered_temp_c = delivered;
    rep.thermal_loss_c = cfg->supply_temp_c - delivered;

    /* Shared manifold flow splits across active North-wall dishwashers */
    double base_manifold_gpm = 2.4 * sqrt(pressure / 50.0);
    if (units == 0u) {
        rep.flow_per_unit_gpm = 0.0;
        rep.total_flow_gpm = 0.0;
    } else {
        double per_unit = (base_manifold_gpm * 1.85) / (0.85 + (double)units);
        if (per_unit > 2.2) per_unit = 2.2;
        rep.flow_per_unit_gpm = per_unit;
        rep.total_flow_gpm = per_unit * (double)units;
    }

    rep.pressure_safe = (pressure >= 35.0 && pressure <= 80.0) ? 1 : 0;
    rep.thermal_efficient = (rep.thermal_loss_c <= 4.5 && delivered >= 52.0) ? 1 : 0;
    return rep;
}

int32_t pra_ai_manor_zone_is_outdoor(pra_ai_manor_zone_t zone) {
    return (zone == PRA_AI_MANOR_ZONE_RUGGED_PLAY_FIELD ||
            zone == PRA_AI_MANOR_ZONE_SIMULATED_GARDEN) ? 1 : 0;
}

pra_ai_manor_integrity_t pra_ai_manor_audit_level0_structures(
    int32_t configured_start_level,
    double  sky_ramp_width_ft,
    double  elevator_x_ft,
    double  elevator_y_ft,
    double  lobby_w_ft,
    double  lobby_h_ft,
    uint8_t dishwasher_red_valve_on
) {
    pra_ai_manor_integrity_t res;
    res.starting_level_is_zero = (configured_start_level == PRA_AI_MANOR_START_LEVEL_ID) ? 1 : 0;
    res.sky_ramp_exact_width = (fabs(sky_ramp_width_ft - PRA_AI_MANOR_SKY_RAMP_WIDTH_FT) <= 1e-6) ? 1 : 0;
    res.elevator_in_ne_quadrant = pra_ai_manor_elevator_is_ne_corner(elevator_x_ft, elevator_y_ft, lobby_w_ft, lobby_h_ft);
    res.dishwasher_valve_on = dishwasher_red_valve_on ? 1 : 0;
    res.all_protected_crafts_valid = (
        res.starting_level_is_zero &&
        res.sky_ramp_exact_width &&
        res.elevator_in_ne_quadrant &&
        res.dishwasher_valve_on
    ) ? 1 : 0;
    return res;
}

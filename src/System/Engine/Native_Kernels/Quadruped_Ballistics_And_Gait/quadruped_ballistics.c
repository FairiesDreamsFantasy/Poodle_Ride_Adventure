/*
 * SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (C11)
 */
#include "quadruped_ballistics.h"
#include <math.h>
#include <string.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double clamp_d(double v, double lo, double hi) {
    if (v < lo) return lo;
    if (v > hi) return hi;
    return v;
}

static double sanitize_d(double v) {
    return isfinite(v) ? v : 0.0;
}

int pra_lineage_is_babylonian(pra_poodle_lineage_t lineage) {
    return (lineage == PRA_LINEAGE_BABYLONIAN_OLGA_OLIVIA ||
            lineage == PRA_LINEAGE_BABYLONIAN_PRISCILLA) ? 1 : 0;
}

double pra_lineage_gallop_period_ms(pra_poodle_lineage_t lineage) {
    if (pra_lineage_is_babylonian(lineage)) return 0.0;
    if (lineage == PRA_LINEAGE_ABIGAIL_MARIGOLD) return PRA_STD_AA_GALLOP_PERIOD_MS;
    return PRA_STD_A_GALLOP_PERIOD_MS;
}

static double gait_period_ms(pra_poodle_lineage_t lineage, pra_gait_mode_t mode) {
    switch (mode) {
        case PRA_GAIT_IDLE:                      return 1000.0;
        case PRA_GAIT_VERY_SLOW_WALK_NYHABINGHI: return 1200.0; /* Heartbeat Nyhabinghi slow pulse */
        case PRA_GAIT_SLOW_WALK_NYHABINGHI:      return 900.0;
        case PRA_GAIT_WALK:                      return 680.0;
        case PRA_GAIT_TROT:                      return 520.0;
        case PRA_GAIT_CANTER:                    return 450.0;
        case PRA_GAIT_GALLOP:                    return pra_lineage_gallop_period_ms(lineage);
        default:                                 return 680.0;
    }
}

static double gait_speed_ft_s(pra_poodle_lineage_t lineage, pra_gait_mode_t mode) {
    double scale = (lineage == PRA_LINEAGE_ABIGAIL_MARIGOLD) ? 1.12 : 1.0;
    switch (mode) {
        case PRA_GAIT_IDLE:                      return 0.0;
        case PRA_GAIT_VERY_SLOW_WALK_NYHABINGHI: return 2.4 * scale;
        case PRA_GAIT_SLOW_WALK_NYHABINGHI:      return 4.2 * scale;
        case PRA_GAIT_WALK:                      return 7.5 * scale;
        case PRA_GAIT_TROT:                      return 12.0 * scale;
        case PRA_GAIT_CANTER:                    return 17.5 * scale;
        case PRA_GAIT_GALLOP:                    return 24.0 * scale;
        default:                                 return 0.0;
    }
}

static double gait_bounce_amplitude_ft(pra_gait_mode_t mode) {
    switch (mode) {
        case PRA_GAIT_IDLE:                      return 0.02;
        case PRA_GAIT_VERY_SLOW_WALK_NYHABINGHI: return 0.06;
        case PRA_GAIT_SLOW_WALK_NYHABINGHI:      return 0.09;
        case PRA_GAIT_WALK:                      return 0.14;
        case PRA_GAIT_TROT:                      return 0.24;
        case PRA_GAIT_CANTER:                    return 0.34;
        case PRA_GAIT_GALLOP:                    return 0.46;
        default:                                 return 0.0;
    }
}

static int32_t beat_for_phase(pra_gait_mode_t mode, double phase) {
    if (mode == PRA_GAIT_GALLOP || mode == PRA_GAIT_CANTER) {
        /* Authentic 1-2-3 asymmetric gallop beat placement: 0.00, 0.28, 0.60 */
        if (phase < 0.28) return 1;
        if (phase < 0.60) return 2;
        return 3;
    }
    if (mode == PRA_GAIT_VERY_SLOW_WALK_NYHABINGHI || mode == PRA_GAIT_SLOW_WALK_NYHABINGHI) {
        /* Nyhabinghi 1-2-3-4 heartbeat pulse */
        if (phase < 0.25) return 1;
        if (phase < 0.50) return 2;
        if (phase < 0.75) return 3;
        return 4;
    }
    return (int32_t)(phase * 4.0) + 1;
}

int pra_gait_evaluate(pra_poodle_lineage_t lineage, pra_gait_mode_t mode,
                      double elapsed_ms, double prev_elapsed_ms,
                      double rider_lean_ratio, pra_gait_metrics_t *out_metrics) {
    if (!out_metrics) return PRA_GAIT_ERR_NULL;
    memset(out_metrics, 0, sizeof(*out_metrics));

    /* Enforce strict Babylonian isolation */
    if (pra_lineage_is_babylonian(lineage)) {
        return PRA_GAIT_ERR_BABYLONIAN_ISOLATED;
    }

    double period = gait_period_ms(lineage, mode);
    if (period <= 1.0) return PRA_GAIT_ERR_INVALID_ARG;

    double t_now = sanitize_d(elapsed_ms);
    double t_prev = sanitize_d(prev_elapsed_ms);
    if (t_now < 0.0) t_now = 0.0;
    if (t_prev < 0.0) t_prev = 0.0;

    double phase = fmod(t_now, period) / period;
    double prev_phase = fmod(t_prev, period) / period;
    double speed = gait_speed_ft_s(lineage, mode);
    double amp = gait_bounce_amplitude_ft(mode);

    /* Poodle body rhythm */
    double poodle_y = amp * sin(2.0 * M_PI * phase);
    double lean = clamp_d(sanitize_d(rider_lean_ratio), 0.0, 1.0);
    /* Rider body lowers proportionally to forward lean, while head stays strictly locked to poodle_y */
    double rider_y = poodle_y - (0.38 * lean);
    double head_y = poodle_y;

    int32_t beat_now = beat_for_phase(mode, phase);
    int32_t beat_prev = beat_for_phase(mode, prev_phase);
    int32_t step_unit = (int32_t)floor(phase * (double)PRA_STEP_UNIT_DIVISIONS);
    if (step_unit >= PRA_STEP_UNIT_DIVISIONS) step_unit = PRA_STEP_UNIT_DIVISIONS - 1;

    out_metrics->cycle_period_ms = period;
    out_metrics->speed_ft_s = speed;
    out_metrics->stride_length_ft = speed * (period / 1000.0);
    out_metrics->poodle_y_offset_ft = poodle_y;
    out_metrics->rider_y_offset_ft = rider_y;
    out_metrics->head_y_offset_ft = head_y;
    out_metrics->phase_0_to_1 = phase;
    out_metrics->beat_index_1_to_3 = beat_now;
    out_metrics->step_unit_0_to_15 = step_unit;
    out_metrics->footfall_triggered = (mode != PRA_GAIT_IDLE && (beat_now != beat_prev || phase < prev_phase)) ? 1 : 0;
    return PRA_GAIT_OK;
}

int pra_ballistics_init(pra_ballistic_state_t *st, pra_poodle_lineage_t lineage,
                        double mass_kg, double x_ft, double y_ft) {
    if (!st) return PRA_GAIT_ERR_NULL;
    memset(st, 0, sizeof(*st));
    if (pra_lineage_is_babylonian(lineage)) {
        return PRA_GAIT_ERR_BABYLONIAN_ISOLATED;
    }
    st->lineage = lineage;
    st->mass_kg = clamp_d(sanitize_d(mass_kg), 12.0, 180.0);
    st->drag_coeff = 0.018;
    st->x_ft = sanitize_d(x_ft);
    st->y_ft = sanitize_d(y_ft);
    return PRA_GAIT_OK;
}

double pra_ballistics_compute_apex_ft(double vz0_ft_s) {
    double v = sanitize_d(vz0_ft_s);
    if (v <= 0.0) return 0.0;
    return (v * v) / (2.0 * PRA_GRAVITY_FT_S2);
}

double pra_ballistics_compute_flight_time_sec(double vz0_ft_s) {
    double v = sanitize_d(vz0_ft_s);
    if (v <= 0.0) return 0.0;
    return (2.0 * v) / PRA_GRAVITY_FT_S2;
}

double pra_ballistics_compute_range_ft(double horizontal_speed_ft_s, double vz0_ft_s) {
    double vx = sanitize_d(horizontal_speed_ft_s);
    if (vx <= 0.0) return 0.0;
    return vx * pra_ballistics_compute_flight_time_sec(vz0_ft_s);
}

int pra_ballistics_launch(pra_ballistic_state_t *st, pra_jump_kind_t kind,
                          double heading_rad, double ground_speed_ft_s,
                          double vertical_boost_ft_s) {
    if (!st) return PRA_GAIT_ERR_NULL;
    if (pra_lineage_is_babylonian(st->lineage)) {
        return PRA_GAIT_ERR_BABYLONIAN_ISOLATED;
    }
    if (kind == PRA_JUMP_NONE) return PRA_GAIT_ERR_INVALID_ARG;

    double h = sanitize_d(heading_rad);
    double spd = clamp_d(sanitize_d(ground_speed_ft_s), 0.0, 48.0);
    double base_vz = 14.5;
    double horiz_mult = 0.0;

    if (kind == PRA_JUMP_STANDING) {
        base_vz = 15.2;
        horiz_mult = 0.0;
    } else if (kind == PRA_JUMP_FORWARD) {
        base_vz = 16.4;
        horiz_mult = 1.05;
        if (spd < 6.0) spd = 6.0;
    } else if (kind == PRA_JUMP_RUNNING) {
        base_vz = 19.6;
        horiz_mult = 1.18;
        if (spd < 14.0) spd = 14.0;
    }

    double vz0 = clamp_d(base_vz + sanitize_d(vertical_boost_ft_s), 6.0, 38.0);
    double vh = spd * horiz_mult;

    st->jump_kind = kind;
    st->airborne = 1;
    st->z_ft = 0.0;
    st->vx_ft_s = vh * cos(h);
    st->vy_ft_s = vh * sin(h);
    st->vz_ft_s = vz0;
    st->elapsed_air_sec = 0.0;
    st->peak_altitude_ft = pra_ballistics_compute_apex_ft(vz0);
    st->predicted_flight_sec = pra_ballistics_compute_flight_time_sec(vz0);
    st->launch_speed_ft_s = sqrt(vh * vh + vz0 * vz0);
    st->touchdown_vz_ft_s = 0.0;
    st->forelimb_impulse_ns = 0.0;
    st->hindlimb_impulse_ns = 0.0;
    st->landing_kinetic_j = 0.0;
    st->landed_this_step = 0;
    return PRA_GAIT_OK;
}

int pra_ballistics_step(pra_ballistic_state_t *st, double dt_sec) {
    if (!st) return PRA_GAIT_ERR_NULL;
    if (pra_lineage_is_babylonian(st->lineage)) {
        return PRA_GAIT_ERR_BABYLONIAN_ISOLATED;
    }
    st->landed_this_step = 0;
    if (!st->airborne) return PRA_GAIT_OK;

    double dt = clamp_d(sanitize_d(dt_sec), 0.0, 0.1);
    if (dt <= 0.0) return PRA_GAIT_OK;

    /* Symplectic Velocity-Verlet integration with mild quadratic air drag */
    double drag_factor = exp(-st->drag_coeff * dt);
    double next_vx = st->vx_ft_s * drag_factor;
    double next_vy = st->vy_ft_s * drag_factor;
    double next_vz = st->vz_ft_s - PRA_GRAVITY_FT_S2 * dt;

    double avg_vx = 0.5 * (st->vx_ft_s + next_vx);
    double avg_vy = 0.5 * (st->vy_ft_s + next_vy);
    double avg_vz = 0.5 * (st->vz_ft_s + next_vz);

    double next_z = st->z_ft + avg_vz * dt;
    if (next_z > st->peak_altitude_ft) st->peak_altitude_ft = next_z;

    if (next_z <= 0.0 && st->vz_ft_s <= 0.0) {
        /* Exact sub-step touchdown interpolation */
        double frac = (st->z_ft > 0.0 && (st->z_ft - next_z) > 1e-9)
                    ? clamp_d(st->z_ft / (st->z_ft - next_z), 0.0, 1.0)
                    : 1.0;
        double sub_dt = dt * frac;
        st->x_ft += avg_vx * sub_dt;
        st->y_ft += avg_vy * sub_dt;
        st->z_ft = 0.0;
        st->elapsed_air_sec += sub_dt;

        double impact_vz_ft_s = fabs(st->vz_ft_s - PRA_GRAVITY_FT_S2 * sub_dt);
        double impact_vz_m_s = impact_vz_ft_s * PRA_FT_TO_M;
        double total_impulse_ns = st->mass_kg * impact_vz_m_s;

        st->touchdown_vz_ft_s = impact_vz_ft_s;
        st->forelimb_impulse_ns = total_impulse_ns * PRA_FORELIMB_LOAD_FRACTION;
        st->hindlimb_impulse_ns = total_impulse_ns * PRA_HINDLIMB_LOAD_FRACTION;
        st->landing_kinetic_j = 0.5 * st->mass_kg * impact_vz_m_s * impact_vz_m_s;
        st->vz_ft_s = 0.0;
        st->airborne = 0;
        st->jump_kind = PRA_JUMP_NONE;
        st->landed_this_step = 1;
        return PRA_GAIT_OK;
    }

    st->x_ft += avg_vx * dt;
    st->y_ft += avg_vy * dt;
    st->z_ft = next_z;
    st->vx_ft_s = next_vx;
    st->vy_ft_s = next_vy;
    st->vz_ft_s = next_vz;
    st->elapsed_air_sec += dt;
    return PRA_GAIT_OK;
}

int pra_ballistics_cancel_on_pause_or_exit(pra_ballistic_state_t *st) {
    if (!st) return PRA_GAIT_ERR_NULL;
    st->airborne = 0;
    st->jump_kind = PRA_JUMP_NONE;
    st->z_ft = 0.0;
    st->vx_ft_s = 0.0;
    st->vy_ft_s = 0.0;
    st->vz_ft_s = 0.0;
    st->landed_this_step = 0;
    return PRA_GAIT_OK;
}

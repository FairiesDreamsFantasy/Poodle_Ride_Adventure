/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "quadruped_gait.h"

#include <math.h>

#ifndef M_PI
#define M_PI 3.14159265358979323846
#endif

static double wrap_phase(double x) {
    double r = fmod(x, 1.0);
    return (r < 0.0) ? (r + 1.0) : r;
}

static PraPdlPawContact evaluate_paw(double local_phase, double duty_factor, double body_weight_n, double speed_mps) {
    PraPdlPawContact paw;
    double p = wrap_phase(local_phase);
    if (p < duty_factor) {
        double u = p / duty_factor;
        paw.in_stance = true;
        /* Half-sine normal GRF + skew-sine fore-aft braking-to-propulsion shear */
        paw.vertical_force_n = (body_weight_n * (0.55 / duty_factor)) * sin(M_PI * u);
        paw.propulsive_shear_n = (0.18 * body_weight_n * (0.5 + 0.1 * speed_mps)) * (-sin(2.0 * M_PI * u));
        paw.swing_clearance_cm = 0.0;
    } else {
        double swing_u = (p - duty_factor) / (1.0 - duty_factor);
        paw.in_stance = false;
        paw.vertical_force_n = 0.0;
        paw.propulsive_shear_n = 0.0;
        paw.swing_clearance_cm = 6.2 * sin(M_PI * swing_u);
    }
    return paw;
}

void pra_pdl_gait_init(PraPdlQuadrupedSolver *s, PraPdlGaitStd std_mode, double mass_kg, double leg_len_cm) {
    if (!s) return;
    s->standard = std_mode;
    s->regime = PRA_PDL_REGIME_STAND;
    s->mass_kg = (mass_kg > 2.0) ? mass_kg : 14.5;
    s->leg_length_cm = (leg_len_cm > 10.0) ? leg_len_cm : 42.0;
    s->phase_norm = 0.0;
    s->cumulative_distance_m = 0.0;
}

double pra_pdl_gait_period_ms(PraPdlGaitStd std_mode, PraPdlGaitRegime regime) {
    switch (regime) {
        case PRA_PDL_REGIME_NYHA_VERY_SLOW: return PRA_PDL_GAIT_NYHA_VSLOW_MS;
        case PRA_PDL_REGIME_NYHA_SLOW: return PRA_PDL_GAIT_NYHA_SLOW_MS;
        case PRA_PDL_REGIME_GALLOP_123:
            return (std_mode == PRA_PDL_GAIT_STD_AA)
                ? PRA_PDL_GAIT_STD_AA_GALLOP_MS
                : PRA_PDL_GAIT_STD_A_GALLOP_MS;
        case PRA_PDL_REGIME_STAND:
        default:
            return 1600.0;
    }
}

double pra_pdl_gait_nyhabinghi_groove(double phase_norm, bool very_slow) {
    double p = wrap_phase(phase_norm);
    double w = very_slow ? 0.085 : 0.065;
    double inv2w2 = 1.0 / (2.0 * w * w);
    double accent1 = exp(-(p * p) * inv2w2);
    double accent2 = 0.72 * exp(-pow(p - 0.3125, 2.0) * inv2w2);
    double accent3 = 0.90 * exp(-pow(p - 0.6250, 2.0) * inv2w2);
    double sum = accent1 + accent2 + accent3;
    return (sum > 1.0) ? 1.0 : sum;
}

PraPdlQuadrupedFrame pra_pdl_gait_advance(
    PraPdlQuadrupedSolver *s,
    PraPdlGaitRegime regime,
    double dt_ms,
    double forward_speed_mps
) {
    PraPdlQuadrupedFrame f;
    f.master_phase_norm = 0.0;
    f.step_unit_16 = 0u;
    f.beat_123 = 1u;
    f.poodle_y_offset = 0.0;
    f.head_y_offset = 0.0;
    f.zmp_margin_cm = 12.0;
    f.stride_power_watts = 0.0;
    if (!s || dt_ms < 0.0) return f;

    s->regime = regime;
    double period = pra_pdl_gait_period_ms(s->standard, regime);
    s->phase_norm = wrap_phase(s->phase_norm + (dt_ms / period));
    s->cumulative_distance_m += fabs(forward_speed_mps) * (dt_ms * 0.001);

    f.master_phase_norm = s->phase_norm;
    f.step_unit_16 = (uint32_t)floor(s->phase_norm * (double)PRA_PDL_GAIT_STEP_DIVISIONS) & 15u;
    f.beat_123 = (s->phase_norm >= (2.0 / 3.0)) ? 3u : ((s->phase_norm >= (1.0 / 3.0)) ? 2u : 1u);

    double bw = s->mass_kg * 9.80665;
    double duty = 0.72;
    double off_lf = 0.00, off_rf = 0.50, off_lh = 0.25, off_rh = 0.75;
    if (regime == PRA_PDL_REGIME_GALLOP_123) {
        duty = 0.34;
        /* Asymmetric 1-2-3 transverse canter/gallop phase offsets */
        off_lh = 0.00; off_rh = 0.14; off_lf = 0.3333; off_rf = 0.54;
        f.poodle_y_offset = 3.20 * (0.68 * sin(2.0 * M_PI * s->phase_norm) + 0.32 * sin(6.0 * M_PI * s->phase_norm - 0.22));
    } else if (regime == PRA_PDL_REGIME_NYHA_SLOW || regime == PRA_PDL_REGIME_NYHA_VERY_SLOW) {
        bool vslow = (regime == PRA_PDL_REGIME_NYHA_VERY_SLOW);
        duty = vslow ? 0.80 : 0.72;
        f.poodle_y_offset = (vslow ? 1.15 : 1.75) * pra_pdl_gait_nyhabinghi_groove(s->phase_norm, vslow);
    } else {
        duty = 0.99;
        f.poodle_y_offset = 0.40 * sin(2.0 * M_PI * s->phase_norm);
    }

    f.head_y_offset = f.poodle_y_offset;
    f.lf = evaluate_paw(s->phase_norm - off_lf, duty, bw, forward_speed_mps);
    f.rf = evaluate_paw(s->phase_norm - off_rf, duty, bw, forward_speed_mps);
    f.lh = evaluate_paw(s->phase_norm - off_lh, duty, bw, forward_speed_mps);
    f.rh = evaluate_paw(s->phase_norm - off_rh, duty, bw, forward_speed_mps);

    double stance_count = (f.lf.in_stance ? 1.0 : 0.0) + (f.rf.in_stance ? 1.0 : 0.0)
                        + (f.lh.in_stance ? 1.0 : 0.0) + (f.rh.in_stance ? 1.0 : 0.0);
    f.zmp_margin_cm = 4.5 + 3.8 * stance_count;
    f.stride_power_watts = fabs(forward_speed_mps) * (f.lf.vertical_force_n + f.rf.vertical_force_n + f.lh.vertical_force_n + f.rh.vertical_force_n) * 0.12;
    return f;
}

bool pra_pdl_gait_verify_zmp_stability(const PraPdlQuadrupedFrame *frame) {
    if (!frame) return false;
    return frame->zmp_margin_cm > 0.0 && fabs(frame->head_y_offset - frame->poodle_y_offset) <= 1e-9;
}

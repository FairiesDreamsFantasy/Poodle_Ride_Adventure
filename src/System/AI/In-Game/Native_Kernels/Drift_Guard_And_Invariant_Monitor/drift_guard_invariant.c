/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "drift_guard_invariant.h"

#include <float.h>
#include <math.h>
#include <string.h>

static double pra_ai_clamp_d(double x, double lo, double hi) {
    if (x < lo) return lo;
    if (x > hi) return hi;
    return x;
}

static double pra_ai_rel_err(double actual, double expected) {
    if (!isfinite(actual) || !isfinite(expected)) {
        return 1.0;
    }
    double denom = fabs(expected) > 1e-12 ? fabs(expected) : 1.0;
    return fabs(actual - expected) / denom;
}

void pra_ai_drift_cusum_init(
    PraAiCusumState *st,
    double target_mean,
    double allowance_k,
    double threshold_h
) {
    if (st == NULL) return;
    memset(st, 0, sizeof(*st));
    st->target_mean = isfinite(target_mean) ? target_mean : 0.0;
    st->allowance_k = (isfinite(allowance_k) && allowance_k >= 0.0) ? allowance_k : 0.5;
    st->threshold_h = (isfinite(threshold_h) && threshold_h > 0.0) ? threshold_h : 5.0;
}

void pra_ai_drift_cusum_reset_accumulators(PraAiCusumState *st) {
    if (st == NULL) return;
    st->s_pos = 0.0;
    st->s_neg = 0.0;
}

PraAiDriftSeverity pra_ai_drift_cusum_update(PraAiCusumState *st, double sample) {
    if (st == NULL || !isfinite(sample)) {
        return PRA_AI_DRIFT_CRITICAL;
    }
    double diff = sample - st->target_mean;
    double next_pos = st->s_pos + diff - st->allowance_k;
    double next_neg = st->s_neg - diff - st->allowance_k;
    st->s_pos = next_pos > 0.0 ? next_pos : 0.0;
    st->s_neg = next_neg > 0.0 ? next_neg : 0.0;
    st->sample_count += 1ull;

    double peak = st->s_pos > st->s_neg ? st->s_pos : st->s_neg;
    if (peak >= st->threshold_h) {
        st->alarm_count += 1u;
        return PRA_AI_DRIFT_CRITICAL;
    }
    if (peak >= st->threshold_h * 0.70) {
        return PRA_AI_DRIFT_WARNING;
    }
    if (peak >= st->threshold_h * 0.40) {
        return PRA_AI_DRIFT_WATCH;
    }
    return PRA_AI_DRIFT_NONE;
}

void pra_ai_drift_ewma_init(
    PraAiEwmaState *st,
    double lambda,
    double control_sigma
) {
    if (st == NULL) return;
    memset(st, 0, sizeof(*st));
    st->lambda = pra_ai_clamp_d(isfinite(lambda) ? lambda : 0.2, 0.01, 0.95);
    st->control_sigma = pra_ai_clamp_d(isfinite(control_sigma) ? control_sigma : 3.0, 1.0, 8.0);
    st->variance_ema = 1e-6;
    st->initialized = false;
}

PraAiDriftSeverity pra_ai_drift_ewma_update(
    PraAiEwmaState *st,
    double sample,
    double *out_z_score
) {
    if (st == NULL || !isfinite(sample)) {
        if (out_z_score != NULL) *out_z_score = 0.0;
        return PRA_AI_DRIFT_CRITICAL;
    }
    if (!st->initialized) {
        st->mean = sample;
        st->variance_ema = 1e-6;
        st->sample_count = 1ull;
        st->initialized = true;
        if (out_z_score != NULL) *out_z_score = 0.0;
        return PRA_AI_DRIFT_NONE;
    }

    double residual = sample - st->mean;
    double sigma = sqrt(st->variance_ema > 1e-9 ? st->variance_ema : 1e-9);
    double z = fabs(residual) / sigma;

    st->mean = st->lambda * sample + (1.0 - st->lambda) * st->mean;
    st->variance_ema = st->lambda * (residual * residual) + (1.0 - st->lambda) * st->variance_ema;
    if (st->variance_ema < 1e-9) {
        st->variance_ema = 1e-9;
    }
    st->sample_count += 1ull;

    if (out_z_score != NULL) {
        *out_z_score = z;
    }
    if (st->sample_count < 5ull) {
        return PRA_AI_DRIFT_NONE;
    }
    if (z >= st->control_sigma) {
        return PRA_AI_DRIFT_CRITICAL;
    }
    if (z >= st->control_sigma * 0.75) {
        return PRA_AI_DRIFT_WARNING;
    }
    if (z >= st->control_sigma * 0.50) {
        return PRA_AI_DRIFT_WATCH;
    }
    return PRA_AI_DRIFT_NONE;
}

void pra_ai_drift_welford_init(PraAiWelfordState *st) {
    if (st == NULL) return;
    st->count = 0ull;
    st->mean = 0.0;
    st->m2 = 0.0;
    st->min_val = DBL_MAX;
    st->max_val = -DBL_MAX;
}

void pra_ai_drift_welford_push(PraAiWelfordState *st, double value) {
    if (st == NULL || !isfinite(value)) return;
    st->count += 1ull;
    double delta = value - st->mean;
    st->mean += delta / (double)st->count;
    double delta2 = value - st->mean;
    st->m2 += delta * delta2;
    if (value < st->min_val) st->min_val = value;
    if (value > st->max_val) st->max_val = value;
}

double pra_ai_drift_welford_variance(const PraAiWelfordState *st) {
    if (st == NULL || st->count < 2ull) return 0.0;
    return st->m2 / (double)(st->count - 1ull);
}

double pra_ai_drift_welford_stddev(const PraAiWelfordState *st) {
    double var = pra_ai_drift_welford_variance(st);
    return var > 0.0 ? sqrt(var) : 0.0;
}

double pra_ai_drift_welford_zscore(const PraAiWelfordState *st, double value) {
    if (st == NULL || st->count < 2ull || !isfinite(value)) return 0.0;
    double sd = pra_ai_drift_welford_stddev(st);
    if (sd < 1e-12) return 0.0;
    return (value - st->mean) / sd;
}

bool pra_ai_drift_head_stability_ok(
    double head_y_offset,
    double poodle_y_offset,
    double rider_y_offset,
    double tolerance
) {
    (void)rider_y_offset;
    if (!isfinite(head_y_offset) || !isfinite(poodle_y_offset)) {
        return false;
    }
    double tol = (isfinite(tolerance) && tolerance >= 0.0) ? tolerance : 1e-6;
    return fabs(head_y_offset - poodle_y_offset) <= tol;
}

static uint32_t pra_popcount_u32(uint32_t x) {
    uint32_t c = 0u;
    while (x != 0u) {
        c += x & 1u;
        x >>= 1u;
    }
    return c;
}

PraAiInvariantAudit pra_ai_drift_audit_invariants(
    const PraAiInvariantSnapshot *snap,
    double rel_tolerance
) {
    PraAiInvariantAudit audit = {0u, 0u, PRA_AI_DRIFT_NONE, 0.0};
    if (snap == NULL) {
        audit.violation_mask = 0xFFu;
        audit.violation_count = 8u;
        audit.severity = PRA_AI_DRIFT_CRITICAL;
        audit.max_relative_error = 1.0;
        return audit;
    }
    double tol = (isfinite(rel_tolerance) && rel_tolerance >= 0.0) ? rel_tolerance : 1e-6;

    double checks[6][2] = {
        {snap->abigay_bark_gain, PRA_AI_DRIFT_ABIGAY_BARK_GAIN},
        {snap->std_a_pet_gain, PRA_AI_DRIFT_PET_GAIN_STD_A},
        {snap->abigail_pet_gain, PRA_AI_DRIFT_PET_GAIN_ABIGAIL},
        {snap->std_a_gallop_ms, PRA_AI_DRIFT_GALLOP_MS_STD_A},
        {snap->std_aa_gallop_ms, PRA_AI_DRIFT_GALLOP_MS_STD_AA},
        {snap->sky_ramp_width_ft, PRA_AI_DRIFT_SKY_RAMP_WIDTH_FT}
    };
    uint32_t flags[6] = {
        PRA_AI_DRIFT_FLAG_BARK_GAIN,
        PRA_AI_DRIFT_FLAG_PET_GAIN,
        PRA_AI_DRIFT_FLAG_PET_GAIN,
        PRA_AI_DRIFT_FLAG_GALLOP_MS,
        PRA_AI_DRIFT_FLAG_GALLOP_MS,
        PRA_AI_DRIFT_FLAG_SKY_RAMP_WIDTH
    };

    for (size_t i = 0; i < 6; ++i) {
        double err = pra_ai_rel_err(checks[i][0], checks[i][1]);
        if (err > audit.max_relative_error) {
            audit.max_relative_error = err;
        }
        if (err > tol) {
            audit.violation_mask |= flags[i];
        }
    }

    double tail_err = pra_ai_rel_err(snap->anninne_tail_deg, PRA_AI_DRIFT_ANNINNE_TAIL_DEG);
    if (tail_err > audit.max_relative_error) {
        audit.max_relative_error = tail_err;
    }
    if (tail_err > tol) {
        audit.violation_mask |= PRA_AI_DRIFT_FLAG_TAIL_ANGLE;
    }

    if (!pra_ai_drift_head_stability_ok(
            snap->head_y_offset, snap->poodle_y_offset, snap->rider_y_offset, tol)) {
        audit.violation_mask |= PRA_AI_DRIFT_FLAG_HEAD_STABILITY;
    }
    if (!(isfinite(snap->hud_top_px) && isfinite(snap->canvas_top_px)
          && snap->hud_top_px < snap->canvas_top_px)) {
        audit.violation_mask |= PRA_AI_DRIFT_FLAG_HUD_PLACEMENT;
    }
    if (snap->start_level_id != PRA_AI_DRIFT_LEVEL_ZERO_ID) {
        audit.violation_mask |= PRA_AI_DRIFT_FLAG_LEVEL_ZERO;
    }

    audit.violation_count = pra_popcount_u32(audit.violation_mask);
    if (audit.violation_count >= 2u
        || (audit.violation_mask & (PRA_AI_DRIFT_FLAG_HUD_PLACEMENT | PRA_AI_DRIFT_FLAG_LEVEL_ZERO | PRA_AI_DRIFT_FLAG_HEAD_STABILITY)) != 0u) {
        audit.severity = PRA_AI_DRIFT_CRITICAL;
    } else if (audit.violation_count == 1u) {
        audit.severity = PRA_AI_DRIFT_WARNING;
    } else {
        audit.severity = PRA_AI_DRIFT_NONE;
    }
    return audit;
}

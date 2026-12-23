/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AI_DRIFT_GUARD_INVARIANT_H
#define PRA_AI_DRIFT_GUARD_INVARIANT_H

#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AI_DRIFT_ABIGAY_BARK_GAIN       0.5125
#define PRA_AI_DRIFT_PET_GAIN_STD_A         1.040
#define PRA_AI_DRIFT_PET_GAIN_ABIGAIL       1.050
#define PRA_AI_DRIFT_GALLOP_MS_STD_A        400.0
#define PRA_AI_DRIFT_GALLOP_MS_STD_AA       300.0
#define PRA_AI_DRIFT_SKY_RAMP_WIDTH_FT      19.5
#define PRA_AI_DRIFT_ANNINNE_TAIL_DEG       45.0
#define PRA_AI_DRIFT_LEVEL_ZERO_ID          0u

#define PRA_AI_DRIFT_FLAG_OK                0u
#define PRA_AI_DRIFT_FLAG_BARK_GAIN         (1u << 0)
#define PRA_AI_DRIFT_FLAG_PET_GAIN          (1u << 1)
#define PRA_AI_DRIFT_FLAG_GALLOP_MS         (1u << 2)
#define PRA_AI_DRIFT_FLAG_SKY_RAMP_WIDTH    (1u << 3)
#define PRA_AI_DRIFT_FLAG_HEAD_STABILITY    (1u << 4)
#define PRA_AI_DRIFT_FLAG_HUD_PLACEMENT     (1u << 5)
#define PRA_AI_DRIFT_FLAG_LEVEL_ZERO        (1u << 6)
#define PRA_AI_DRIFT_FLAG_TAIL_ANGLE        (1u << 7)

typedef enum PraAiDriftSeverity {
    PRA_AI_DRIFT_NONE = 0,
    PRA_AI_DRIFT_WATCH = 1,
    PRA_AI_DRIFT_WARNING = 2,
    PRA_AI_DRIFT_CRITICAL = 3
} PraAiDriftSeverity;

typedef struct PraAiCusumState {
    double target_mean;
    double allowance_k;
    double threshold_h;
    double s_pos;
    double s_neg;
    uint64_t sample_count;
    uint32_t alarm_count;
} PraAiCusumState;

typedef struct PraAiEwmaState {
    double lambda;
    double mean;
    double variance_ema;
    double control_sigma;
    uint64_t sample_count;
    bool initialized;
} PraAiEwmaState;

typedef struct PraAiWelfordState {
    uint64_t count;
    double mean;
    double m2;
    double min_val;
    double max_val;
} PraAiWelfordState;

typedef struct PraAiInvariantSnapshot {
    double abigay_bark_gain;
    double std_a_pet_gain;
    double abigail_pet_gain;
    double std_a_gallop_ms;
    double std_aa_gallop_ms;
    double sky_ramp_width_ft;
    double anninne_tail_deg;
    double head_y_offset;
    double poodle_y_offset;
    double rider_y_offset;
    double hud_top_px;
    double canvas_top_px;
    uint32_t start_level_id;
} PraAiInvariantSnapshot;

typedef struct PraAiInvariantAudit {
    uint32_t violation_mask;
    uint32_t violation_count;
    PraAiDriftSeverity severity;
    double max_relative_error;
} PraAiInvariantAudit;

void pra_ai_drift_cusum_init(
    PraAiCusumState *st,
    double target_mean,
    double allowance_k,
    double threshold_h
);
PraAiDriftSeverity pra_ai_drift_cusum_update(PraAiCusumState *st, double sample);
void pra_ai_drift_cusum_reset_accumulators(PraAiCusumState *st);

void pra_ai_drift_ewma_init(
    PraAiEwmaState *st,
    double lambda,
    double control_sigma
);
PraAiDriftSeverity pra_ai_drift_ewma_update(
    PraAiEwmaState *st,
    double sample,
    double *out_z_score
);

void pra_ai_drift_welford_init(PraAiWelfordState *st);
void pra_ai_drift_welford_push(PraAiWelfordState *st, double value);
double pra_ai_drift_welford_variance(const PraAiWelfordState *st);
double pra_ai_drift_welford_stddev(const PraAiWelfordState *st);
double pra_ai_drift_welford_zscore(const PraAiWelfordState *st, double value);

PraAiInvariantAudit pra_ai_drift_audit_invariants(
    const PraAiInvariantSnapshot *snap,
    double rel_tolerance
);

bool pra_ai_drift_head_stability_ok(
    double head_y_offset,
    double poodle_y_offset,
    double rider_y_offset,
    double tolerance
);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AI_DRIFT_GUARD_INVARIANT_H */

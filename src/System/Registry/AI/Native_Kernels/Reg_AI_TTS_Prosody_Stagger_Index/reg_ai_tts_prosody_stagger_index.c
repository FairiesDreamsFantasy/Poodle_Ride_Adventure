/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "reg_ai_tts_prosody_stagger_index.h"

#include <math.h>
#include <stddef.h>

static uint32_t fnv1a_step(uint32_t h, uint32_t v) {
    h ^= (v & 0xFFU);
    h *= 16777619U;
    h ^= ((v >> 8) & 0xFFU);
    h *= 16777619U;
    return h;
}

PraRegAiTtsMetrics pra_reg_ai_tts_evaluate(double alpha, double beta, double gamma) {
    double a = isfinite(alpha) ? fabs(alpha) : 0.0;
    double b = isfinite(beta) ? fabs(beta) : 0.0;
    double g = isfinite(gamma) ? fabs(gamma) : 0.0;

    double denom = PRA_REG_AIT_RATE > 1e-9 ? PRA_REG_AIT_RATE : 1.0;
    double primary = (a * 0.6180339887 + b * 0.3819660113 + PRA_REG_AIT_STAG) / denom;
    double damped = primary / (1.0 + exp(-0.15 * (g + 1.0)));
    double margin = (a + b + PRA_REG_AIT_OK) / (fabs(PRA_REG_AIT_STAG) + fabs(PRA_REG_AIT_OK) + 1.0);

    uint32_t h = 2166136261U;
    h = fnv1a_step(h, (uint32_t)llround(primary * 100.0));
    h = fnv1a_step(h, (uint32_t)llround(damped * 100.0));

    PraRegAiTtsMetrics out;
    out.primary_score = primary;
    out.damped_response = damped;
    out.normalized_margin = margin;
    out.signature_hash = h;
    out.compliant = isfinite(primary) && isfinite(damped) && (primary >= 0.0) && (damped >= 0.0);
    return out;
}

double pra_reg_ai_tts_accum_window(const double *samples, uint32_t count, double weight) {
    if (samples == NULL || count == 0U) {
        return 0.0;
    }
    double w = isfinite(weight) ? fabs(weight) : 1.0;
    double sum = 0.0;
    for (uint32_t i = 0U; i < count; ++i) {
        double v = isfinite(samples[i]) ? samples[i] : 0.0;
        sum += v * w;
    }
    return sum / (double)count;
}

bool pra_reg_ai_tts_verify_invariants(void) {
    PraRegAiTtsMetrics m = pra_reg_ai_tts_evaluate(180.0, 1.0, 1.0);
    const double win[4] = { 180.0, 1.0, 1.0, 1.0 };
    double avg = pra_reg_ai_tts_accum_window(win, 4U, 1.0);
    return m.compliant && (m.signature_hash != 0U) && isfinite(avg) && (avg >= 0.0);
}

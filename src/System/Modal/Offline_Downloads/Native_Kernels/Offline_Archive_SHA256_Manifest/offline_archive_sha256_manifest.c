/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "offline_archive_sha256_manifest.h"

#include <math.h>
#include <stddef.h>

static uint32_t fnv1a_step(uint32_t h, uint32_t v) {
    h ^= (v & 0xFFU);
    h *= 16777619U;
    h ^= ((v >> 8) & 0xFFU);
    h *= 16777619U;
    return h;
}

PraModOffShaMetrics pra_mod_off_sha_evaluate(double alpha, double beta, double gamma) {
    double a = isfinite(alpha) ? fabs(alpha) : 0.0;
    double b = isfinite(beta) ? fabs(beta) : 0.0;
    double g = isfinite(gamma) ? fabs(gamma) : 0.0;

    double denom = PRA_MOD_OFF_BLK > 1e-9 ? PRA_MOD_OFF_BLK : 1.0;
    double primary = (a * 0.6180339887 + b * 0.3819660113 + PRA_MOD_OFF_BITS) / denom;
    double damped = primary / (1.0 + exp(-0.15 * (g + 1.0)));
    double margin = (a + b + PRA_MOD_OFF_VER) / (fabs(PRA_MOD_OFF_BITS) + fabs(PRA_MOD_OFF_VER) + 1.0);

    uint32_t h = 2166136261U;
    h = fnv1a_step(h, (uint32_t)llround(primary * 100.0));
    h = fnv1a_step(h, (uint32_t)llround(damped * 100.0));

    PraModOffShaMetrics out;
    out.primary_score = primary;
    out.damped_response = damped;
    out.normalized_margin = margin;
    out.signature_hash = h;
    out.compliant = isfinite(primary) && isfinite(damped) && (primary >= 0.0) && (damped >= 0.0);
    return out;
}

double pra_mod_off_sha_accum_window(const double *samples, uint32_t count, double weight) {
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

bool pra_mod_off_sha_verify_invariants(void) {
    PraModOffShaMetrics m = pra_mod_off_sha_evaluate(256.0, 64.0, 3.0);
    const double win[4] = { 256.0, 64.0, 3.0, 1.0 };
    double avg = pra_mod_off_sha_accum_window(win, 4U, 1.0);
    return m.compliant && (m.signature_hash != 0U) && isfinite(avg) && (avg >= 0.0);
}

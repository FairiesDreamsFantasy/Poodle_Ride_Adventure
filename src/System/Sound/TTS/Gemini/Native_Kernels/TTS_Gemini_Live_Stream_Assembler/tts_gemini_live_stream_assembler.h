/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_GEM_H
#define PRA_TTS_GEM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_GEM_ALPHA_CONST (24000.0)
#define PRA_TTS_GEM_BETA_CONST (3.8)
#define PRA_TTS_GEM_GAMMA_CONST (20.0)

typedef struct PraTtsGemMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsGemMetrics;

PraTtsGemMetrics pra_tts_gem_evaluate(double alpha, double beta, double gamma);
double pra_tts_gem_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_gem_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_GEM_H */

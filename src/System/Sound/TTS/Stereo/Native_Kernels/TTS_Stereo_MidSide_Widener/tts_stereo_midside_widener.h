/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_STR_H
#define PRA_TTS_STR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_STR_ALPHA_CONST (1.0)
#define PRA_TTS_STR_BETA_CONST (0.5)
#define PRA_TTS_STR_GAMMA_CONST (0.85)

typedef struct PraTtsStrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsStrMetrics;

PraTtsStrMetrics pra_tts_str_evaluate(double alpha, double beta, double gamma);
double pra_tts_str_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_str_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_STR_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_LJP_H
#define PRA_TTS_LJP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_LJP_ALPHA_CONST (1.02)
#define PRA_TTS_LJP_BETA_CONST (0.98)
#define PRA_TTS_LJP_GAMMA_CONST (155.0)

typedef struct PraTtsLjpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsLjpMetrics;

PraTtsLjpMetrics pra_tts_ljp_evaluate(double alpha, double beta, double gamma);
double pra_tts_ljp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_ljp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_LJP_H */

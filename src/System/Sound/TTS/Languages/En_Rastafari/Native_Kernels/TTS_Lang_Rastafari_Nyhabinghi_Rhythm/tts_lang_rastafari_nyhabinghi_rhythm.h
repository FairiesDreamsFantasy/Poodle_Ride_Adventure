/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_LRS_H
#define PRA_TTS_LRS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_LRS_ALPHA_CONST (1.0)
#define PRA_TTS_LRS_BETA_CONST (0.92)
#define PRA_TTS_LRS_GAMMA_CONST (400.0)

typedef struct PraTtsLrsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsLrsMetrics;

PraTtsLrsMetrics pra_tts_lrs_evaluate(double alpha, double beta, double gamma);
double pra_tts_lrs_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_lrs_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_LRS_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_PAN_H
#define PRA_TTS_PAN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_PAN_ALPHA_CONST (0.785398)
#define PRA_TTS_PAN_BETA_CONST (45.0)
#define PRA_TTS_PAN_GAMMA_CONST (180.0)

typedef struct PraTtsPanMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsPanMetrics;

PraTtsPanMetrics pra_tts_pan_evaluate(double alpha, double beta, double gamma);
double pra_tts_pan_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_pan_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_PAN_H */

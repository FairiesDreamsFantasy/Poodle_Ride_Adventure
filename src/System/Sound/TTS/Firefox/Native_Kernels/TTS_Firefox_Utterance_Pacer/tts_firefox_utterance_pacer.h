/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_FFX_H
#define PRA_TTS_FFX_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_FFX_ALPHA_CONST (1.0)
#define PRA_TTS_FFX_BETA_CONST (1.0)
#define PRA_TTS_FFX_GAMMA_CONST (180.0)

typedef struct PraTtsFfxMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsFfxMetrics;

PraTtsFfxMetrics pra_tts_ffx_evaluate(double alpha, double beta, double gamma);
double pra_tts_ffx_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_ffx_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_FFX_H */

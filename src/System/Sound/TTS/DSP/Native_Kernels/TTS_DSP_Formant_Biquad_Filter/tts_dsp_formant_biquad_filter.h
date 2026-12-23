/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_DSP_H
#define PRA_TTS_DSP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_DSP_ALPHA_CONST (500.0)
#define PRA_TTS_DSP_BETA_CONST (1500.0)
#define PRA_TTS_DSP_GAMMA_CONST (2500.0)

typedef struct PraTtsDspMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsDspMetrics;

PraTtsDspMetrics pra_tts_dsp_evaluate(double alpha, double beta, double gamma);
double pra_tts_dsp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_dsp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_DSP_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_MVC_H
#define PRA_TTS_MVC_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_MVC_ALPHA_CONST (1.0)
#define PRA_TTS_MVC_BETA_CONST (2.0)
#define PRA_TTS_MVC_GAMMA_CONST (0.95)

typedef struct PraTtsMvcMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsMvcMetrics;

PraTtsMvcMetrics pra_tts_mvc_evaluate(double alpha, double beta, double gamma);
double pra_tts_mvc_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_mvc_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_MVC_H */

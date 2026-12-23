/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SCR_TTS_H
#define PRA_SCR_TTS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SCR_TTS_ALPHA_CONST (45.0)
#define PRA_SCR_TTS_BETA_CONST (250.0)
#define PRA_SCR_TTS_GAMMA_CONST (1.0)

typedef struct PraScrTtsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraScrTtsMetrics;

PraScrTtsMetrics pra_scr_tts_evaluate(double alpha, double beta, double gamma);
double pra_scr_tts_accum_window(const double *samples, uint32_t count, double weight);
bool pra_scr_tts_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SCR_TTS_H */

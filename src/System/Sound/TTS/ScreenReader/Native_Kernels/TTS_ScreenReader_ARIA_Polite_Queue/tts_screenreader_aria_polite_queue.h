/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_SCR_H
#define PRA_TTS_SCR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_SCR_ALPHA_CONST (250.0)
#define PRA_TTS_SCR_BETA_CONST (1.0)
#define PRA_TTS_SCR_GAMMA_CONST (4.0)

typedef struct PraTtsScrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsScrMetrics;

PraTtsScrMetrics pra_tts_scr_evaluate(double alpha, double beta, double gamma);
double pra_tts_scr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_scr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_SCR_H */

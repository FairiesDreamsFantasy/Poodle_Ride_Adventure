/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_EQZ_H
#define PRA_TTS_EQZ_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_EQZ_ALPHA_CONST (250.0)
#define PRA_TTS_EQZ_BETA_CONST (3000.0)
#define PRA_TTS_EQZ_GAMMA_CONST (8000.0)

typedef struct PraTtsEqzMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsEqzMetrics;

PraTtsEqzMetrics pra_tts_eqz_evaluate(double alpha, double beta, double gamma);
double pra_tts_eqz_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_eqz_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_EQZ_H */

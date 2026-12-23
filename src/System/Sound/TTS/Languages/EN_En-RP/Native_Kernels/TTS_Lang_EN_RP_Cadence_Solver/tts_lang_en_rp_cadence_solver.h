/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_LRP_H
#define PRA_TTS_LRP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_LRP_ALPHA_CONST (1.0)
#define PRA_TTS_LRP_BETA_CONST (1.04)
#define PRA_TTS_LRP_GAMMA_CONST (165.0)

typedef struct PraTtsLrpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsLrpMetrics;

PraTtsLrpMetrics pra_tts_lrp_evaluate(double alpha, double beta, double gamma);
double pra_tts_lrp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_lrp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_LRP_H */

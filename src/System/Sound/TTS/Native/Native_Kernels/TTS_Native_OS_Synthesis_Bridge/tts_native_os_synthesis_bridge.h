/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_NAT_H
#define PRA_TTS_NAT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_NAT_ALPHA_CONST (1.0)
#define PRA_TTS_NAT_BETA_CONST (0.95)
#define PRA_TTS_NAT_GAMMA_CONST (1.15)

typedef struct PraTtsNatMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsNatMetrics;

PraTtsNatMetrics pra_tts_nat_evaluate(double alpha, double beta, double gamma);
double pra_tts_nat_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_nat_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_NAT_H */

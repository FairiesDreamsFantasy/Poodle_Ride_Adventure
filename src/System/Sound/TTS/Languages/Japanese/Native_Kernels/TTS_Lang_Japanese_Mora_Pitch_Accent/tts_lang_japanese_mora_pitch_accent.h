/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_LJPN_H
#define PRA_TTS_LJPN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_LJPN_ALPHA_CONST (120.0)
#define PRA_TTS_LJPN_BETA_CONST (1.0)
#define PRA_TTS_LJPN_GAMMA_CONST (1.12)

typedef struct PraTtsLjpnMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsLjpnMetrics;

PraTtsLjpnMetrics pra_tts_ljpn_evaluate(double alpha, double beta, double gamma);
double pra_tts_ljpn_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_ljpn_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_LJPN_H */

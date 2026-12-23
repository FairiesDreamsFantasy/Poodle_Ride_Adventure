/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_TTS_CHR_H
#define PRA_TTS_CHR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_TTS_CHR_ALPHA_CONST (1.0)
#define PRA_TTS_CHR_BETA_CONST (1.05)
#define PRA_TTS_CHR_GAMMA_CONST (160.0)

typedef struct PraTtsChrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraTtsChrMetrics;

PraTtsChrMetrics pra_tts_chr_evaluate(double alpha, double beta, double gamma);
double pra_tts_chr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_tts_chr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_TTS_CHR_H */

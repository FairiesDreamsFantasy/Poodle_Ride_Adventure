/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_STT_SCR_H
#define PRA_STT_SCR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_STT_SCR_ALPHA_CONST (100.0)
#define PRA_STT_SCR_BETA_CONST (1.25)
#define PRA_STT_SCR_GAMMA_CONST (10.0)

typedef struct PraSttScrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSttScrMetrics;

PraSttScrMetrics pra_stt_scr_evaluate(double alpha, double beta, double gamma);
double pra_stt_scr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_stt_scr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_STT_SCR_H */

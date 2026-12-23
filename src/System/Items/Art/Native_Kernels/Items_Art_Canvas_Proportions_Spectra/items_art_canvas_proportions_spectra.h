/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_ART_H
#define PRA_ITM_ART_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_ART_ALPHA_CONST (1.6180339)
#define PRA_ITM_ART_BETA_CONST (3.5)
#define PRA_ITM_ART_GAMMA_CONST (6.0)

typedef struct PraItmArtMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmArtMetrics;

PraItmArtMetrics pra_itm_art_evaluate(double alpha, double beta, double gamma);
double pra_itm_art_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_art_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_ART_H */

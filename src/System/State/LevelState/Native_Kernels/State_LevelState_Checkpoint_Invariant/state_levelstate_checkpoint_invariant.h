/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_STT_LVL_H
#define PRA_STT_LVL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_STT_LVL_ALPHA_CONST (1.0)
#define PRA_STT_LVL_BETA_CONST (16.0)
#define PRA_STT_LVL_GAMMA_CONST (3.0)

typedef struct PraSttLvlMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSttLvlMetrics;

PraSttLvlMetrics pra_stt_lvl_evaluate(double alpha, double beta, double gamma);
double pra_stt_lvl_accum_window(const double *samples, uint32_t count, double weight);
bool pra_stt_lvl_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_STT_LVL_H */

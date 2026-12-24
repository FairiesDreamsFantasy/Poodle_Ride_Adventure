/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_LVL_WNX_H
#define PRA_LVL_WNX_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_LVL_WNX_ALPHA_CONST (9.80665)
#define PRA_LVL_WNX_BETA_CONST (1.5)
#define PRA_LVL_WNX_GAMMA_CONST (4.0)

typedef struct PraLvlWnxMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraLvlWnxMetrics;

PraLvlWnxMetrics pra_lvl_wnx_evaluate(double alpha, double beta, double gamma);
double pra_lvl_wnx_accum_window(const double *samples, uint32_t count, double weight);
bool pra_lvl_wnx_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_LVL_WNX_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_LVL_MGM_H
#define PRA_LVL_MGM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_LVL_MGM_ALPHA_CONST (5.0)
#define PRA_LVL_MGM_BETA_CONST (3.0)
#define PRA_LVL_MGM_GAMMA_CONST (15.0)

typedef struct PraLvlMgmMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraLvlMgmMetrics;

PraLvlMgmMetrics pra_lvl_mgm_evaluate(double alpha, double beta, double gamma);
double pra_lvl_mgm_accum_window(const double *samples, uint32_t count, double weight);
bool pra_lvl_mgm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_LVL_MGM_H */

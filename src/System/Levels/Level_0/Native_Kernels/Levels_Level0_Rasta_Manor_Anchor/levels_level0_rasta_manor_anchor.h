/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_LVL_LV0_H
#define PRA_LVL_LV0_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_LVL_LV0_ALPHA_CONST (19.5)
#define PRA_LVL_LV0_BETA_CONST (1320.0)
#define PRA_LVL_LV0_GAMMA_CONST (4000.0)

typedef struct PraLvlLv0Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraLvlLv0Metrics;

PraLvlLv0Metrics pra_lvl_lv0_evaluate(double alpha, double beta, double gamma);
double pra_lvl_lv0_accum_window(const double *samples, uint32_t count, double weight);
bool pra_lvl_lv0_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_LVL_LV0_H */

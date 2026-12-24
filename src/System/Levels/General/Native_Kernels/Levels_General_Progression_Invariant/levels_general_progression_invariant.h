/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_LVL_GEN_H
#define PRA_LVL_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_LVL_GEN_ALPHA_CONST (0.0)
#define PRA_LVL_GEN_BETA_CONST (1.0)
#define PRA_LVL_GEN_GAMMA_CONST (5.0)

typedef struct PraLvlGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraLvlGenMetrics;

PraLvlGenMetrics pra_lvl_gen_evaluate(double alpha, double beta, double gamma);
double pra_lvl_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_lvl_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_LVL_GEN_H */

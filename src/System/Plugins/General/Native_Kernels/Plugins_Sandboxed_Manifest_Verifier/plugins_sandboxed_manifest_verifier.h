/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_PLG_GEN_H
#define PRA_PLG_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_PLG_GEN_ALPHA_CONST (4.0)
#define PRA_PLG_GEN_BETA_CONST (8.0)
#define PRA_PLG_GEN_GAMMA_CONST (2.0)

typedef struct PraPlgGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraPlgGenMetrics;

PraPlgGenMetrics pra_plg_gen_evaluate(double alpha, double beta, double gamma);
double pra_plg_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_plg_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_PLG_GEN_H */

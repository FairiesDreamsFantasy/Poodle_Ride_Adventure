/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_PLG_HOOKS_H
#define PRA_REG_PLG_HOOKS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_PLG_MAX (16.0)
#define PRA_REG_PLG_GPL (3.0)
#define PRA_REG_PLG_OK (1.0)

typedef struct PraRegPlgHMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegPlgHMetrics;

PraRegPlgHMetrics pra_reg_plg_h_evaluate(double alpha, double beta, double gamma);
double pra_reg_plg_h_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_plg_h_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_PLG_HOOKS_H */

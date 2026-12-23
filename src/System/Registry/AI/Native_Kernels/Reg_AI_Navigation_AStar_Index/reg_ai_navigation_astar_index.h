/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AI_NAV_H
#define PRA_REG_AI_NAV_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_AIN_SQRT2 (1.41421356)
#define PRA_REG_AIN_DOOR (30.0)
#define PRA_REG_AIN_Y (200.0)

typedef struct PraRegAiNavMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegAiNavMetrics;

PraRegAiNavMetrics pra_reg_ai_nav_evaluate(double alpha, double beta, double gamma);
double pra_reg_ai_nav_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ai_nav_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AI_NAV_H */

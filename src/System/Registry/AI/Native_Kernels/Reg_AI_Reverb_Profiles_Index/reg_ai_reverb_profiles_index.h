/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AI_REVERB_H
#define PRA_REG_AI_REVERB_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_AIR_C (0.161)
#define PRA_REG_AIR_E1 (120.0)
#define PRA_REG_AIR_E2 (150.0)

typedef struct PraRegAiRvbMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegAiRvbMetrics;

PraRegAiRvbMetrics pra_reg_ai_rvb_evaluate(double alpha, double beta, double gamma);
double pra_reg_ai_rvb_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ai_rvb_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AI_REVERB_H */

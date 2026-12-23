/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_IDX_HUB_H
#define PRA_REG_IDX_HUB_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_IX_HUB (1.0)
#define PRA_REG_IX_SCI (999.99)
#define PRA_REG_IX_OK (1.0)

typedef struct PraRegIdxCMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegIdxCMetrics;

PraRegIdxCMetrics pra_reg_idx_c_evaluate(double alpha, double beta, double gamma);
double pra_reg_idx_c_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_idx_c_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_IDX_HUB_H */

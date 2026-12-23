/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_HEADCOAT_H
#define PRA_REG_CH_HEADCOAT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_CHC_COL (16.0)
#define PRA_REG_CHC_SKN (2.0)
#define PRA_REG_CHC_OK (1.0)

typedef struct PraRegChHedMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChHedMetrics;

PraRegChHedMetrics pra_reg_ch_hed_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_hed_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_hed_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_HEADCOAT_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_CLASSIC_H
#define PRA_REG_CH_CLASSIC_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_CCL_BOW (0.0)
#define PRA_REG_CCL_CLS (1.0)
#define PRA_REG_CCL_OK (1.0)

typedef struct PraRegChClsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChClsMetrics;

PraRegChClsMetrics pra_reg_ch_cls_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_cls_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_cls_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_CLASSIC_H */

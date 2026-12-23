/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_NOSE_H
#define PRA_REG_CH_NOSE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_CHN_A (4.0)
#define PRA_REG_CHN_WET (0.88)
#define PRA_REG_CHN_DRY (0.05)

typedef struct PraRegChNosMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChNosMetrics;

PraRegChNosMetrics pra_reg_ch_nos_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_nos_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_nos_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_NOSE_H */

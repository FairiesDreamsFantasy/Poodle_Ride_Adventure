/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_ABIGAIL_H
#define PRA_REG_CH_ABIGAIL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_CBL_GAL (300.0)
#define PRA_REG_CBL_PET (1.050)
#define PRA_REG_CBL_E1 (150.0)

typedef struct PraRegChAblMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChAblMetrics;

PraRegChAblMetrics pra_reg_ch_abl_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_abl_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_abl_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_ABIGAIL_H */

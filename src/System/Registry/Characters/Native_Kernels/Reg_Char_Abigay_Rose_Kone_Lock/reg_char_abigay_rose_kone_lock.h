/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_ABIGAY_H
#define PRA_REG_CH_ABIGAY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_CAB_BARK (0.5125)
#define PRA_REG_CAB_GAL (400.0)
#define PRA_REG_CAB_PET (1.040)

typedef struct PraRegChAbgMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChAbgMetrics;

PraRegChAbgMetrics pra_reg_ch_abg_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_abg_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_abg_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_ABIGAY_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_DYMOND_H
#define PRA_REG_CH_DYMOND_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_CDY_YEL (0.10)
#define PRA_REG_CDY_E1 (150.0)
#define PRA_REG_CDY_PET (1.040)

typedef struct PraRegChDymMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChDymMetrics;

PraRegChDymMetrics pra_reg_ch_dym_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_dym_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_dym_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_DYMOND_H */

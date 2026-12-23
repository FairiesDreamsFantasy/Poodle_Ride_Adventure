/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AR_WARP_H
#define PRA_REG_AR_WARP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_ARW_Z (12.0)
#define PRA_REG_ARW_RET (1.0)
#define PRA_REG_ARW_OK (1.0)

typedef struct PraRegArWrpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegArWrpMetrics;

PraRegArWrpMetrics pra_reg_ar_wrp_evaluate(double alpha, double beta, double gamma);
double pra_reg_ar_wrp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ar_wrp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AR_WARP_H */

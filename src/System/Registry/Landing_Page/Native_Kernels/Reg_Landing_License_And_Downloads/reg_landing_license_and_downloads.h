/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_LP_LICENSE_H
#define PRA_REG_LP_LICENSE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_LPL_GPL (3.0)
#define PRA_REG_LPL_CC (4.0)
#define PRA_REG_LPL_OK (1.0)

typedef struct PraRegLpLicMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegLpLicMetrics;

PraRegLpLicMetrics pra_reg_lp_lic_evaluate(double alpha, double beta, double gamma);
double pra_reg_lp_lic_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_lp_lic_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_LP_LICENSE_H */

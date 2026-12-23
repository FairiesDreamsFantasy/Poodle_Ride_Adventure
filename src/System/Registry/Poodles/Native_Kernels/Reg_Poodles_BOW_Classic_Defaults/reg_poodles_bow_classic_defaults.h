/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_PDL_DEFAULTS_H
#define PRA_REG_PDL_DEFAULTS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_PDL_BOW (1.0)
#define PRA_REG_PDL_CLS (2.0)
#define PRA_REG_PDL_OK (1.0)

typedef struct PraRegPdlDMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegPdlDMetrics;

PraRegPdlDMetrics pra_reg_pdl_d_evaluate(double alpha, double beta, double gamma);
double pra_reg_pdl_d_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_pdl_d_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_PDL_DEFAULTS_H */

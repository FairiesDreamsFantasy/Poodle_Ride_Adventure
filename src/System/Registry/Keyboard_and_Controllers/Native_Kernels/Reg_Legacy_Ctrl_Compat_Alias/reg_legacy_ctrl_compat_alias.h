/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_KBC_LEGACY_H
#define PRA_REG_KBC_LEGACY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_KBL_A (1.0)
#define PRA_REG_KBL_MAPS (8.0)
#define PRA_REG_KBL_OK (1.0)

typedef struct PraRegKbcLMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegKbcLMetrics;

PraRegKbcLMetrics pra_reg_kbc_l_evaluate(double alpha, double beta, double gamma);
double pra_reg_kbc_l_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_kbc_l_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_KBC_LEGACY_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_KBC_MAIN_H
#define PRA_REG_KBC_MAIN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_KBM_DPS (180.0)
#define PRA_REG_KBM_SNP (45.0)
#define PRA_REG_KBM_A (2.0)

typedef struct PraRegKbcMMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegKbcMMetrics;

PraRegKbcMMetrics pra_reg_kbc_m_evaluate(double alpha, double beta, double gamma);
double pra_reg_kbc_m_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_kbc_m_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_KBC_MAIN_H */

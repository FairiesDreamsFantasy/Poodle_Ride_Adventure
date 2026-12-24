/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_GEN_MAN_H
#define PRA_REG_GEN_MAN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_GNM_VER (3.5)
#define PRA_REG_GNM_MODS (18.0)
#define PRA_REG_GNM_OK (1.0)

typedef struct PraRegGenMMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegGenMMetrics;

PraRegGenMMetrics pra_reg_gen_m_evaluate(double alpha, double beta, double gamma);
double pra_reg_gen_m_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_gen_m_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_GEN_MAN_H */

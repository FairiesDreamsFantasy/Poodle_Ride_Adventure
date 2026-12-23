/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_LVL_START_H
#define PRA_REG_LVL_START_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_LV0_ID (0.0)
#define PRA_REG_LV0_NX (26.0)
#define PRA_REG_LV0_CAR (13.0)

typedef struct PraRegLvl0Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegLvl0Metrics;

PraRegLvl0Metrics pra_reg_lvl_0_evaluate(double alpha, double beta, double gamma);
double pra_reg_lvl_0_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_lvl_0_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_LVL_START_H */

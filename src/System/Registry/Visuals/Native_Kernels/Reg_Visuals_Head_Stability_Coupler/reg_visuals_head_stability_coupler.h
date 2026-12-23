/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_VIS_HEADSTAB_H
#define PRA_REG_VIS_HEADSTAB_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_VHS_P (4.0)
#define PRA_REG_VHS_DEC (1.0)
#define PRA_REG_VHS_OK (1.0)

typedef struct PraRegVisHsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegVisHsMetrics;

PraRegVisHsMetrics pra_reg_vis_hs_evaluate(double alpha, double beta, double gamma);
double pra_reg_vis_hs_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_vis_hs_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_VIS_HEADSTAB_H */

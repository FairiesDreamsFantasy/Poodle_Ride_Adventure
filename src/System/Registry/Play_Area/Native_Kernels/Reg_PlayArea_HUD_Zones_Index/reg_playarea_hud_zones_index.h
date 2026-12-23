/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_PA_ZONES_H
#define PRA_REG_PA_ZONES_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_PAZ_HUD (1.0)
#define PRA_REG_PAZ_CNV (0.0)
#define PRA_REG_PAZ_OK (1.0)

typedef struct PraRegPaZMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegPaZMetrics;

PraRegPaZMetrics pra_reg_pa_z_evaluate(double alpha, double beta, double gamma);
double pra_reg_pa_z_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_pa_z_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_PA_ZONES_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_EN3_H
#define PRA_VIS_EN3_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_EN3_ALPHA_CONST (32.0)
#define PRA_VIS_EN3_BETA_CONST (0.88)
#define PRA_VIS_EN3_GAMMA_CONST (1.0)

typedef struct PraVisEn3Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisEn3Metrics;

PraVisEn3Metrics pra_vis_en3_evaluate(double alpha, double beta, double gamma);
double pra_vis_en3_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_en3_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_EN3_H */

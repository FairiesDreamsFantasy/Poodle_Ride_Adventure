/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_EN4_H
#define PRA_VIS_EN4_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_EN4_ALPHA_CONST (16.6667)
#define PRA_VIS_EN4_BETA_CONST (64.0)
#define PRA_VIS_EN4_GAMMA_CONST (4.0)

typedef struct PraVisEn4Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisEn4Metrics;

PraVisEn4Metrics pra_vis_en4_evaluate(double alpha, double beta, double gamma);
double pra_vis_en4_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_en4_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_EN4_H */

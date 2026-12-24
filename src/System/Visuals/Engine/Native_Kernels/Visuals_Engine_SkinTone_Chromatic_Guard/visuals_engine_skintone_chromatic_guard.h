/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_EN5_H
#define PRA_VIS_EN5_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_EN5_ALPHA_CONST (1.1)
#define PRA_VIS_EN5_BETA_CONST (2.2)
#define PRA_VIS_EN5_GAMMA_CONST (0.055)

typedef struct PraVisEn5Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisEn5Metrics;

PraVisEn5Metrics pra_vis_en5_evaluate(double alpha, double beta, double gamma);
double pra_vis_en5_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_en5_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_EN5_H */

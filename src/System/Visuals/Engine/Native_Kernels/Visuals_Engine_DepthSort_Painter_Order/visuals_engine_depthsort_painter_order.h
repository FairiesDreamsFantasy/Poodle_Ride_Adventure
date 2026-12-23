/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_EN6_H
#define PRA_VIS_EN6_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_EN6_ALPHA_CONST (100.0)
#define PRA_VIS_EN6_BETA_CONST (4.0)
#define PRA_VIS_EN6_GAMMA_CONST (1.0)

typedef struct PraVisEn6Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisEn6Metrics;

PraVisEn6Metrics pra_vis_en6_evaluate(double alpha, double beta, double gamma);
double pra_vis_en6_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_en6_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_EN6_H */

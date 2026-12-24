/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_EN1_H
#define PRA_VIS_EN1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_EN1_ALPHA_CONST (1.0)
#define PRA_VIS_EN1_BETA_CONST (16.0)
#define PRA_VIS_EN1_GAMMA_CONST (9.0)

typedef struct PraVisEn1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisEn1Metrics;

PraVisEn1Metrics pra_vis_en1_evaluate(double alpha, double beta, double gamma);
double pra_vis_en1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_en1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_EN1_H */

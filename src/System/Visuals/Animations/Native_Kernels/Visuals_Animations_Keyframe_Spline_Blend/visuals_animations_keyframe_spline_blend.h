/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_AN1_H
#define PRA_VIS_AN1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_AN1_ALPHA_CONST (1.04)
#define PRA_VIS_AN1_BETA_CONST (400.0)
#define PRA_VIS_AN1_GAMMA_CONST (0.5)

typedef struct PraVisAn1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisAn1Metrics;

PraVisAn1Metrics pra_vis_an1_evaluate(double alpha, double beta, double gamma);
double pra_vis_an1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_an1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_AN1_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_IX1_H
#define PRA_VIS_IX1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_IX1_ALPHA_CONST (6.0)
#define PRA_VIS_IX1_BETA_CONST (1.0)
#define PRA_VIS_IX1_GAMMA_CONST (0.997)

typedef struct PraVisIx1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisIx1Metrics;

PraVisIx1Metrics pra_vis_ix1_evaluate(double alpha, double beta, double gamma);
double pra_vis_ix1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_ix1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_IX1_H */

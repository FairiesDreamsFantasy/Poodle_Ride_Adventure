/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_RS3_H
#define PRA_VIS_RS3_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_RS3_ALPHA_CONST (1.25)
#define PRA_VIS_RS3_BETA_CONST (2.0)
#define PRA_VIS_RS3_GAMMA_CONST (0.5)

typedef struct PraVisRs3Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisRs3Metrics;

PraVisRs3Metrics pra_vis_rs3_evaluate(double alpha, double beta, double gamma);
double pra_vis_rs3_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_rs3_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_RS3_H */

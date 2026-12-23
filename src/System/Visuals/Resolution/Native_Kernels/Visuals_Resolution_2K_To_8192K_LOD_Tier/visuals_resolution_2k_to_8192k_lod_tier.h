/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_RS1_H
#define PRA_VIS_RS1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_RS1_ALPHA_CONST (8192.0)
#define PRA_VIS_RS1_BETA_CONST (2.0)
#define PRA_VIS_RS1_GAMMA_CONST (1.6)

typedef struct PraVisRs1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisRs1Metrics;

PraVisRs1Metrics pra_vis_rs1_evaluate(double alpha, double beta, double gamma);
double pra_vis_rs1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_rs1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_RS1_H */

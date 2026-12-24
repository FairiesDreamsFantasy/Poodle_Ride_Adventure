/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_RS4_H
#define PRA_VIS_RS4_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_RS4_ALPHA_CONST (180.0)
#define PRA_VIS_RS4_BETA_CONST (8.0)
#define PRA_VIS_RS4_GAMMA_CONST (1.0)

typedef struct PraVisRs4Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisRs4Metrics;

PraVisRs4Metrics pra_vis_rs4_evaluate(double alpha, double beta, double gamma);
double pra_vis_rs4_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_rs4_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_RS4_H */

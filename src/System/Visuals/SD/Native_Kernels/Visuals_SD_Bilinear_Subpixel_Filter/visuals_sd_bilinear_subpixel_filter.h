/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_SD1_H
#define PRA_VIS_SD1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_SD1_ALPHA_CONST (640.0)
#define PRA_VIS_SD1_BETA_CONST (480.0)
#define PRA_VIS_SD1_GAMMA_CONST (1.0)

typedef struct PraVisSd1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisSd1Metrics;

PraVisSd1Metrics pra_vis_sd1_evaluate(double alpha, double beta, double gamma);
double pra_vis_sd1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_sd1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_SD1_H */

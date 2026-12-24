/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_HD1_H
#define PRA_VIS_HD1_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_HD1_ALPHA_CONST (2.0)
#define PRA_VIS_HD1_BETA_CONST (1920.0)
#define PRA_VIS_HD1_GAMMA_CONST (1080.0)

typedef struct PraVisHd1Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisHd1Metrics;

PraVisHd1Metrics pra_vis_hd1_evaluate(double alpha, double beta, double gamma);
double pra_vis_hd1_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_hd1_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_HD1_H */

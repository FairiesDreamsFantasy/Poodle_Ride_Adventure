/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_VIS_HD2_H
#define PRA_VIS_HD2_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_VIS_HD2_ALPHA_CONST (1.5)
#define PRA_VIS_HD2_BETA_CONST (2.2)
#define PRA_VIS_HD2_GAMMA_CONST (1.0)

typedef struct PraVisHd2Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraVisHd2Metrics;

PraVisHd2Metrics pra_vis_hd2_evaluate(double alpha, double beta, double gamma);
double pra_vis_hd2_accum_window(const double *samples, uint32_t count, double weight);
bool pra_vis_hd2_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_VIS_HD2_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_LVL_W01_H
#define PRA_LVL_W01_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_LVL_W01_ALPHA_CONST (400.0)
#define PRA_LVL_W01_BETA_CONST (100.0)
#define PRA_LVL_W01_GAMMA_CONST (12.0)

typedef struct PraLvlW01Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraLvlW01Metrics;

PraLvlW01Metrics pra_lvl_w01_evaluate(double alpha, double beta, double gamma);
double pra_lvl_w01_accum_window(const double *samples, uint32_t count, double weight);
bool pra_lvl_w01_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_LVL_W01_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_HWO_GEN_H
#define PRA_HWO_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_HWO_GEN_ALPHA_CONST (60.0)
#define PRA_HWO_GEN_BETA_CONST (0.85)
#define PRA_HWO_GEN_GAMMA_CONST (2.0)

typedef struct PraHwoGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraHwoGenMetrics;

PraHwoGenMetrics pra_hwo_gen_evaluate(double alpha, double beta, double gamma);
double pra_hwo_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_hwo_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_HWO_GEN_H */

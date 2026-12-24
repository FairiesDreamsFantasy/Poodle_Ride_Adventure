/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_GAI_SF2_H
#define PRA_GAI_SF2_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_GAI_SF2_ALPHA_CONST (19.5)
#define PRA_GAI_SF2_BETA_CONST (1320.0)
#define PRA_GAI_SF2_GAMMA_CONST (4000.0)

typedef struct PraGaiSf2Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraGaiSf2Metrics;

PraGaiSf2Metrics pra_gai_sf2_evaluate(double alpha, double beta, double gamma);
double pra_gai_sf2_accum_window(const double *samples, uint32_t count, double weight);
bool pra_gai_sf2_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_GAI_SF2_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AUD_BUS_H
#define PRA_AUD_BUS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AUD_BUS_ALPHA_CONST (1.0)
#define PRA_AUD_BUS_BETA_CONST (0.8)
#define PRA_AUD_BUS_GAMMA_CONST (0.5)

typedef struct PraAudBusMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraAudBusMetrics;

PraAudBusMetrics pra_aud_bus_evaluate(double alpha, double beta, double gamma);
double pra_aud_bus_accum_window(const double *samples, uint32_t count, double weight);
bool pra_aud_bus_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AUD_BUS_H */

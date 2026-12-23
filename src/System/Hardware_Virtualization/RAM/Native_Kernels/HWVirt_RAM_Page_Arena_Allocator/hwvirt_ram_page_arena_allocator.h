/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_HWV_RAM_H
#define PRA_HWV_RAM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_HWV_RAM_ALPHA_CONST (4096.0)
#define PRA_HWV_RAM_BETA_CONST (64.0)
#define PRA_HWV_RAM_GAMMA_CONST (1.0)

typedef struct PraHwvRamMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraHwvRamMetrics;

PraHwvRamMetrics pra_hwv_ram_evaluate(double alpha, double beta, double gamma);
double pra_hwv_ram_accum_window(const double *samples, uint32_t count, double weight);
bool pra_hwv_ram_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_HWV_RAM_H */

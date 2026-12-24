/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_HWV_CPU_H
#define PRA_HWV_CPU_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_HWV_CPU_ALPHA_CONST (60.0)
#define PRA_HWV_CPU_BETA_CONST (16.6667)
#define PRA_HWV_CPU_GAMMA_CONST (1.0)

typedef struct PraHwvCpuMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraHwvCpuMetrics;

PraHwvCpuMetrics pra_hwv_cpu_evaluate(double alpha, double beta, double gamma);
double pra_hwv_cpu_accum_window(const double *samples, uint32_t count, double weight);
bool pra_hwv_cpu_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_HWV_CPU_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_HWV_GPU_H
#define PRA_HWV_GPU_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_HWV_GPU_ALPHA_CONST (64.0)
#define PRA_HWV_GPU_BETA_CONST (16.0)
#define PRA_HWV_GPU_GAMMA_CONST (4.0)

typedef struct PraHwvGpuMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraHwvGpuMetrics;

PraHwvGpuMetrics pra_hwv_gpu_evaluate(double alpha, double beta, double gamma);
double pra_hwv_gpu_accum_window(const double *samples, uint32_t count, double weight);
bool pra_hwv_gpu_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_HWV_GPU_H */

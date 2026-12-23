/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_HWV_VID_H
#define PRA_HWV_VID_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_HWV_VID_ALPHA_CONST (2.2)
#define PRA_HWV_VID_BETA_CONST (60.0)
#define PRA_HWV_VID_GAMMA_CONST (2.0)

typedef struct PraHwvVidMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraHwvVidMetrics;

PraHwvVidMetrics pra_hwv_vid_evaluate(double alpha, double beta, double gamma);
double pra_hwv_vid_accum_window(const double *samples, uint32_t count, double weight);
bool pra_hwv_vid_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_HWV_VID_H */

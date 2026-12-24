/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_HWV_SND_H
#define PRA_HWV_SND_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_HWV_SND_ALPHA_CONST (48000.0)
#define PRA_HWV_SND_BETA_CONST (120.0)
#define PRA_HWV_SND_GAMMA_CONST (150.0)

typedef struct PraHwvSndMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraHwvSndMetrics;

PraHwvSndMetrics pra_hwv_snd_evaluate(double alpha, double beta, double gamma);
double pra_hwv_snd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_hwv_snd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_HWV_SND_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SFX_SHM_H
#define PRA_SFX_SHM_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SFX_SHM_ALPHA_CONST (2.4)
#define PRA_SFX_SHM_BETA_CONST (1.2)
#define PRA_SFX_SHM_GAMMA_CONST (6.28318)

typedef struct PraSfxShmMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSfxShmMetrics;

PraSfxShmMetrics pra_sfx_shm_evaluate(double alpha, double beta, double gamma);
double pra_sfx_shm_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sfx_shm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SFX_SHM_H */

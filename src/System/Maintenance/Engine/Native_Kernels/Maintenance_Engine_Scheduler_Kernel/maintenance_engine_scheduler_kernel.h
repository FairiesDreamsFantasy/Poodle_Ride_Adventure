/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MNT_ENG_H
#define PRA_MNT_ENG_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MNT_ENG_ALPHA_CONST (16.6667)
#define PRA_MNT_ENG_BETA_CONST (4.0)
#define PRA_MNT_ENG_GAMMA_CONST (8.0)

typedef struct PraMntEngMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraMntEngMetrics;

PraMntEngMetrics pra_mnt_eng_evaluate(double alpha, double beta, double gamma);
double pra_mnt_eng_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mnt_eng_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MNT_ENG_H */

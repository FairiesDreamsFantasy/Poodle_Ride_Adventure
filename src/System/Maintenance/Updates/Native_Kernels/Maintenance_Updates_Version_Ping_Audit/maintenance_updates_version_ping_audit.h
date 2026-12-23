/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MNT_UPD_H
#define PRA_MNT_UPD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MNT_UPD_ALPHA_CONST (9.98)
#define PRA_MNT_UPD_BETA_CONST (2.5)
#define PRA_MNT_UPD_GAMMA_CONST (12.0)

typedef struct PraMntUpdMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraMntUpdMetrics;

PraMntUpdMetrics pra_mnt_upd_evaluate(double alpha, double beta, double gamma);
double pra_mnt_upd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mnt_upd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MNT_UPD_H */

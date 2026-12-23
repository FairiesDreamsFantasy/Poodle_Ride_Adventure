/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MOD_OFF_SHA_H
#define PRA_MOD_OFF_SHA_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MOD_OFF_BITS (256.0)
#define PRA_MOD_OFF_BLK (64.0)
#define PRA_MOD_OFF_VER (3.0)

typedef struct PraModOffShaMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraModOffShaMetrics;

PraModOffShaMetrics pra_mod_off_sha_evaluate(double alpha, double beta, double gamma);
double pra_mod_off_sha_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mod_off_sha_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MOD_OFF_SHA_H */

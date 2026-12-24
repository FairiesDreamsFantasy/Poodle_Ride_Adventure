/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MOD_TOUCH_HIT_H
#define PRA_MOD_TOUCH_HIT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MOD_TCH_MIN_PX (44.0)
#define PRA_MOD_TCH_GAP_PX (8.0)
#define PRA_MOD_TCH_Z (120.0)

typedef struct PraModTchHitMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraModTchHitMetrics;

PraModTchHitMetrics pra_mod_tch_hit_evaluate(double alpha, double beta, double gamma);
double pra_mod_tch_hit_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mod_tch_hit_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MOD_TOUCH_HIT_H */

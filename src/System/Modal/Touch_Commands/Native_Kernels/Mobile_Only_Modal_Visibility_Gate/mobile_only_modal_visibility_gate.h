/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MOD_TOUCH_VIS_H
#define PRA_MOD_TOUCH_VIS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MOD_TV_PHONE_MAX (600.0)
#define PRA_MOD_TV_DPI_REF (160.0)
#define PRA_MOD_TV_MASK (1.0)

typedef struct PraModTchVisMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraModTchVisMetrics;

PraModTchVisMetrics pra_mod_tch_vis_evaluate(double alpha, double beta, double gamma);
double pra_mod_tch_vis_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mod_tch_vis_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MOD_TOUCH_VIS_H */

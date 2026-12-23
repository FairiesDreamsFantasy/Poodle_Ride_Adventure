/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_ANIMAL_ZF_H
#define PRA_UI_ANIMAL_ZF_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_ANI_MIN_W (140.0)
#define PRA_UI_ANI_GAP (12.0)
#define PRA_UI_ANI_TARGET (44.0)

typedef struct PraUiAniZfMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiAniZfMetrics;

PraUiAniZfMetrics pra_ui_ani_zf_evaluate(double alpha, double beta, double gamma);
double pra_ui_ani_zf_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_ani_zf_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_ANIMAL_ZF_H */

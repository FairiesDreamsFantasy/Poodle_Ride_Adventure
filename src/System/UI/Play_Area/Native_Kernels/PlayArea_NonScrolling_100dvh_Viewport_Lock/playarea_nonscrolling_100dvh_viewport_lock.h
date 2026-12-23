/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_DVH_LOCK_H
#define PRA_UI_PA_DVH_LOCK_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_DVH_BAR (48.0)
#define PRA_UI_DVH_HUD (72.0)
#define PRA_UI_DVH_DECK (210.0)

typedef struct PraUiPaDvhMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaDvhMetrics;

PraUiPaDvhMetrics pra_ui_pa_dvh_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_dvh_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_dvh_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_DVH_LOCK_H */

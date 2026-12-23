/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_ACTION_H
#define PRA_UI_PA_ACTION_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PAACT_CD (80.0)
#define PRA_UI_PAACT_BTN (8.0)
#define PRA_UI_PAACT_OK (1.0)

typedef struct PraUiPaActMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaActMetrics;

PraUiPaActMetrics pra_ui_pa_act_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_act_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_act_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_ACTION_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_PAUSE_H
#define PRA_UI_PA_PAUSE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PRS_DEBOUNCE (120.0)
#define PRA_UI_PRS_PITCH (1.0)
#define PRA_UI_PRS_RATE (1.05)

typedef struct PraUiPaPrsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaPrsMetrics;

PraUiPaPrsMetrics pra_ui_pa_prs_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_prs_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_prs_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_PAUSE_H */

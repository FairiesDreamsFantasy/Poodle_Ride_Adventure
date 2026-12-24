/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_BADGE_H
#define PRA_UI_PA_BADGE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PABDG_ID (1.0)
#define PRA_UI_PABDG_W (140.0)
#define PRA_UI_PABDG_OK (1.0)

typedef struct PraUiPaBdgMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaBdgMetrics;

PraUiPaBdgMetrics pra_ui_pa_bdg_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_bdg_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_bdg_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_BADGE_H */

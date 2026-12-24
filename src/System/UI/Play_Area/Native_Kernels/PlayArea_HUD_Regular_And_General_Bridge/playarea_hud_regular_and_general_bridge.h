/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_HUD_RG_H
#define PRA_UI_PA_HUD_RG_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_HRG_SLOTS (6.0)
#define PRA_UI_HRG_GRILLS (0.0)
#define PRA_UI_HRG_OK (1.0)

typedef struct PraUiPaHrgMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaHrgMetrics;

PraUiPaHrgMetrics pra_ui_pa_hrg_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_hrg_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_hrg_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_HUD_RG_H */

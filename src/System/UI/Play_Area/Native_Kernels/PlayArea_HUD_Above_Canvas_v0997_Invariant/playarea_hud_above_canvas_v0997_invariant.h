/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_HUD_v0997_H
#define PRA_UI_PA_HUD_v0997_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PA_HUD_Z (40.0)
#define PRA_UI_PA_CNV_ID (997.0)
#define PRA_UI_PA_TOP_OK (1.0)

typedef struct PraUiPaHudMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaHudMetrics;

PraUiPaHudMetrics pra_ui_pa_hud_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_hud_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_hud_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_HUD_v0997_H */

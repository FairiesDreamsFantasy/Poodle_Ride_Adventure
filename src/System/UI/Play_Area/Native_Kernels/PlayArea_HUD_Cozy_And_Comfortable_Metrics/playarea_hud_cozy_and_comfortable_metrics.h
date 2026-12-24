/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_HUD_CZ_H
#define PRA_UI_PA_HUD_CZ_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_HCZ_PAD (16.0)
#define PRA_UI_HCZ_GAP (10.0)
#define PRA_UI_HCZ_RAD (12.0)

typedef struct PraUiPaHczMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaHczMetrics;

PraUiPaHczMetrics pra_ui_pa_hcz_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_hcz_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_hcz_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_HUD_CZ_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_HUD_CR_H
#define PRA_UI_PA_HUD_CR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_HCR_H (88.0)
#define PRA_UI_HCR_CTR (7.0)
#define PRA_UI_HCR_OK (1.0)

typedef struct PraUiPaHcrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaHcrMetrics;

PraUiPaHcrMetrics pra_ui_pa_hcr_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_hcr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_hcr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_HUD_CR_H */

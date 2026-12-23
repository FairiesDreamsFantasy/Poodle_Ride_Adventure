/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_HUD_DK_H
#define PRA_UI_PA_HUD_DK_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_HDK_H (88.0)
#define PRA_UI_HDK_LUMA (0.08)
#define PRA_UI_HDK_CTR (12.5)

typedef struct PraUiPaHdkMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaHdkMetrics;

PraUiPaHdkMetrics pra_ui_pa_hdk_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_hdk_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_hdk_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_HUD_DK_H */

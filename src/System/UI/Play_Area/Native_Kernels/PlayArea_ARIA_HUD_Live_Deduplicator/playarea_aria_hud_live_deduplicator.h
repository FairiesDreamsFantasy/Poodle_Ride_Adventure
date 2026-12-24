/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_ARIA_H
#define PRA_UI_PA_ARIA_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PAARI_CD (450.0)
#define PRA_UI_PAARI_LEN (160.0)
#define PRA_UI_PAARI_ONCE (1.0)

typedef struct PraUiPaAriMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaAriMetrics;

PraUiPaAriMetrics pra_ui_pa_ari_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_ari_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_ari_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_ARIA_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_DPR_H
#define PRA_UI_PA_DPR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PADPR_MAXW (1200.0)
#define PRA_UI_PADPR_MAXH (800.0)
#define PRA_UI_PADPR_PAD (1.0)

typedef struct PraUiPaDprMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaDprMetrics;

PraUiPaDprMetrics pra_ui_pa_dpr_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_dpr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_dpr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_DPR_H */

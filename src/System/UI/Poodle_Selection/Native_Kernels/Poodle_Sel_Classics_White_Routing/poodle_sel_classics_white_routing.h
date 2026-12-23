/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PS_CLASSICS_H
#define PRA_UI_PS_CLASSICS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PSC_CLSA (1.0)
#define PRA_UI_PSC_CLSAA (2.0)
#define PRA_UI_PSC_LOCK (1.0)

typedef struct PraUiPsCwMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPsCwMetrics;

PraUiPsCwMetrics pra_ui_ps_cw_evaluate(double alpha, double beta, double gamma);
double pra_ui_ps_cw_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_ps_cw_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PS_CLASSICS_H */

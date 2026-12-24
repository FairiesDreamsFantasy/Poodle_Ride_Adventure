/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_EXPANDER_H
#define PRA_UI_PA_EXPANDER_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_EXP_BASE (5.0)
#define PRA_UI_EXP_MORE (8.0)
#define PRA_UI_EXP_H (44.0)

typedef struct PraUiPaExpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaExpMetrics;

PraUiPaExpMetrics pra_ui_pa_exp_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_exp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_exp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_EXPANDER_H */

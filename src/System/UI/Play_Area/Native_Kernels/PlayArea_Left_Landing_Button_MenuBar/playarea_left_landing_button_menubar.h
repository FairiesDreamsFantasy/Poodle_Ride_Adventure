/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_LBTN_H
#define PRA_UI_PA_LBTN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_LBTN_MINW (160.0)
#define PRA_UI_LBTN_MINH (44.0)
#define PRA_UI_LBTN_POS (0.0)

typedef struct PraUiPaLbtnMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaLbtnMetrics;

PraUiPaLbtnMetrics pra_ui_pa_lbtn_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_lbtn_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_lbtn_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_LBTN_H */

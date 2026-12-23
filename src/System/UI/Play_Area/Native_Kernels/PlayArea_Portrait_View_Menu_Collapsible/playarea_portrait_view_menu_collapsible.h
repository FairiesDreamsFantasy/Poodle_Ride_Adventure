/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_MENU_H
#define PRA_UI_PA_MENU_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PAMNU_H (48.0)
#define PRA_UI_PAMNU_COL (16.0)
#define PRA_UI_PAMNU_MS (180.0)

typedef struct PraUiPaMnuMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaMnuMetrics;

PraUiPaMnuMetrics pra_ui_pa_mnu_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_mnu_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_mnu_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_MENU_H */

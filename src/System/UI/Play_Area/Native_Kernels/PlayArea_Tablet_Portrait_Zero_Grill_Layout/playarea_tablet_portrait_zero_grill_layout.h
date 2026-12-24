/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_TABLET_H
#define PRA_UI_PA_TABLET_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_TBL_MIN_W (600.0)
#define PRA_UI_TBL_MAX_CANV (1200.0)
#define PRA_UI_TBL_GRILLS (0.0)

typedef struct PraUiPaTblMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaTblMetrics;

PraUiPaTblMetrics pra_ui_pa_tbl_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_tbl_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_tbl_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_TABLET_H */

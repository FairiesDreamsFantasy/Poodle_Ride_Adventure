/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PS_CAROUSEL_H
#define PRA_UI_PS_CAROUSEL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PSCR_CARD (160.0)
#define PRA_UI_PSCR_BTN (44.0)
#define PRA_UI_PSCR_GAP (12.0)

typedef struct PraUiPsCarMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPsCarMetrics;

PraUiPsCarMetrics pra_ui_ps_car_evaluate(double alpha, double beta, double gamma);
double pra_ui_ps_car_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_ps_car_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PS_CAROUSEL_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_INV_TAP_H
#define PRA_UI_INV_TAP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_ITAP_MS (90.0)
#define PRA_UI_ITAP_PX (44.0)
#define PRA_UI_ITAP_OK (1.0)

typedef struct PraUiInvTapMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiInvTapMetrics;

PraUiInvTapMetrics pra_ui_inv_tap_evaluate(double alpha, double beta, double gamma);
double pra_ui_inv_tap_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_inv_tap_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_INV_TAP_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_INV_ARROW_H
#define PRA_UI_INV_ARROW_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_INV_COLS (4.0)
#define PRA_UI_INV_ROWS (6.0)
#define PRA_UI_INV_LOCK (1.0)

typedef struct PraUiInvArrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiInvArrMetrics;

PraUiInvArrMetrics pra_ui_inv_arr_evaluate(double alpha, double beta, double gamma);
double pra_ui_inv_arr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_inv_arr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_INV_ARROW_H */

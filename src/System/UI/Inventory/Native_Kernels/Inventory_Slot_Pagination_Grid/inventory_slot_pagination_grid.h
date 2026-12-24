/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_INV_GRID_H
#define PRA_UI_INV_GRID_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_IGRD_CAP (24.0)
#define PRA_UI_IGRD_CELL (64.0)
#define PRA_UI_IGRD_GAP (8.0)

typedef struct PraUiInvGrdMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiInvGrdMetrics;

PraUiInvGrdMetrics pra_ui_inv_grd_evaluate(double alpha, double beta, double gamma);
double pra_ui_inv_grd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_inv_grd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_INV_GRID_H */

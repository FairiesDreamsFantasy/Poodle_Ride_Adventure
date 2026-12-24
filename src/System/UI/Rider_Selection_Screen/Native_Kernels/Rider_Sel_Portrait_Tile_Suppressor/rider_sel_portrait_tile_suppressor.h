/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_RS_TILE_SUP_H
#define PRA_UI_RS_TILE_SUP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_RST_DESK (1024.0)
#define PRA_UI_RST_TILE (120.0)
#define PRA_UI_RST_HIDE (1.0)

typedef struct PraUiRsTilMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiRsTilMetrics;

PraUiRsTilMetrics pra_ui_rs_til_evaluate(double alpha, double beta, double gamma);
double pra_ui_rs_til_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_rs_til_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_RS_TILE_SUP_H */

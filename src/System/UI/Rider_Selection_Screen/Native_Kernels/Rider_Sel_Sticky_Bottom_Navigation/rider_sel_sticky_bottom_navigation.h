/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_RS_NAVBAR_H
#define PRA_UI_RS_NAVBAR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_RSN_H (60.0)
#define PRA_UI_RSN_MIN (44.0)
#define PRA_UI_RSN_PAD (12.0)

typedef struct PraUiRsNavMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiRsNavMetrics;

PraUiRsNavMetrics pra_ui_rs_nav_evaluate(double alpha, double beta, double gamma);
double pra_ui_rs_nav_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_rs_nav_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_RS_NAVBAR_H */

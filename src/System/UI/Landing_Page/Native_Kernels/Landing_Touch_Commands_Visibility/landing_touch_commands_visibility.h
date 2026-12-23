/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_LANDING_VIS_H
#define PRA_UI_LANDING_VIS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_LND_BP (1024.0)
#define PRA_UI_LND_BTN (48.0)
#define PRA_UI_LND_MOB (1.0)

typedef struct PraUiLndVisMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiLndVisMetrics;

PraUiLndVisMetrics pra_ui_lnd_vis_evaluate(double alpha, double beta, double gamma);
double pra_ui_lnd_vis_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_lnd_vis_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_LANDING_VIS_H */

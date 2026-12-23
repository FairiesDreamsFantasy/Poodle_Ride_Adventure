/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_AUTOHIDE_H
#define PRA_UI_PA_AUTOHIDE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_AHD_HYST_MS (250.0)
#define PRA_UI_AHD_MODES (3.0)
#define PRA_UI_AHD_EN (1.0)

typedef struct PraUiPaAhdMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaAhdMetrics;

PraUiPaAhdMetrics pra_ui_pa_ahd_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_ahd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_ahd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_AUTOHIDE_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_CRUISE_H
#define PRA_UI_PA_CRUISE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PACRS_V (12.0)
#define PRA_UI_PACRS_DRM (0.0)
#define PRA_UI_PACRS_OK (1.0)

typedef struct PraUiPaCrsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaCrsMetrics;

PraUiPaCrsMetrics pra_ui_pa_crs_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_crs_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_crs_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_CRUISE_H */

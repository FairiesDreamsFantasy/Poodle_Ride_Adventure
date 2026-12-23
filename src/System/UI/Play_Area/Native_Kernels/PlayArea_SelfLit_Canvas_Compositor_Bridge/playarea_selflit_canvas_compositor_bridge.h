/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_SELFLIT_H
#define PRA_UI_PA_SELFLIT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_SLC_STAGES (3.0)
#define PRA_UI_SLC_MIN_L (1.0)
#define PRA_UI_SLC_OK (1.0)

typedef struct PraUiPaSlcMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaSlcMetrics;

PraUiPaSlcMetrics pra_ui_pa_slc_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_slc_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_slc_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_SELFLIT_H */

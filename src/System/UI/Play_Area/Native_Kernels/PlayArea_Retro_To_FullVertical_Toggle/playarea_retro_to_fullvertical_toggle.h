/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_SWITCH_H
#define PRA_UI_PA_SWITCH_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_SW_RETRO (1.0)
#define PRA_UI_SW_VERT (2.0)
#define PRA_UI_SW_MS (150.0)

typedef struct PraUiPaSwMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaSwMetrics;

PraUiPaSwMetrics pra_ui_pa_sw_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_sw_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_sw_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_SWITCH_H */

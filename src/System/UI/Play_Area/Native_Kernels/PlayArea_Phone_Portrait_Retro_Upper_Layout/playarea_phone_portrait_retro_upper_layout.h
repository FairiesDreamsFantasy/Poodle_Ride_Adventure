/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_PHONE_H
#define PRA_UI_PA_PHONE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PHN_MAX_W (600.0)
#define PRA_UI_PHN_ASP (1.7777778)
#define PRA_UI_PHN_SAFE (1.0)

typedef struct PraUiPaPhnMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaPhnMetrics;

PraUiPaPhnMetrics pra_ui_pa_phn_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_phn_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_phn_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_PHONE_H */

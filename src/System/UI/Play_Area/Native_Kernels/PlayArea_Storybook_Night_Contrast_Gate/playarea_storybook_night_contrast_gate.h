/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_SBN_H
#define PRA_UI_PA_SBN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PASBN_S (16.0)
#define PRA_UI_PASBN_E (3.0)
#define PRA_UI_PASBN_L (7.0)

typedef struct PraUiPaSbnMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaSbnMetrics;

PraUiPaSbnMetrics pra_ui_pa_sbn_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_sbn_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_sbn_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_SBN_H */

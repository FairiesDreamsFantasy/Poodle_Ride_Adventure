/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_GPA_H
#define PRA_UI_PA_GPA_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PAGPA_RAD (15.0)
#define PRA_UI_PAGPA_POLL (16.0)
#define PRA_UI_PAGPA_OK (1.0)

typedef struct PraUiPaGpaMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaGpaMetrics;

PraUiPaGpaMetrics pra_ui_pa_gpa_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_gpa_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_gpa_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_GPA_H */

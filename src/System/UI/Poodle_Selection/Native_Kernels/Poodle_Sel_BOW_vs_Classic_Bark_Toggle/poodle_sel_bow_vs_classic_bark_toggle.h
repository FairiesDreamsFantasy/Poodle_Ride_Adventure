/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PS_BOW_H
#define PRA_UI_PS_BOW_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_PSB_DEF (1.0)
#define PRA_UI_PSB_OP (2.0)
#define PRA_UI_PSB_SAFE (1.0)

typedef struct PraUiPsBowMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPsBowMetrics;

PraUiPsBowMetrics pra_ui_ps_bow_evaluate(double alpha, double beta, double gamma);
double pra_ui_ps_bow_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_ps_bow_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PS_BOW_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_UI_STORY_H
#define PRA_REG_UI_STORY_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_US_S (16.0)
#define PRA_REG_US_E (3.0)
#define PRA_REG_US_CR (7.0)

typedef struct PraRegUiSbnMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegUiSbnMetrics;

PraRegUiSbnMetrics pra_reg_ui_sbn_evaluate(double alpha, double beta, double gamma);
double pra_reg_ui_sbn_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ui_sbn_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_UI_STORY_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_RS_COMPACT_H
#define PRA_UI_RS_COMPACT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_RSC_SCALE (0.75)
#define PRA_UI_RSC_CNT (3.0)
#define PRA_UI_RSC_OK (1.0)

typedef struct PraUiRsCmpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiRsCmpMetrics;

PraUiRsCmpMetrics pra_ui_rs_cmp_evaluate(double alpha, double beta, double gamma);
double pra_ui_rs_cmp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_rs_cmp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_RS_COMPACT_H */

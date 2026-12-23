/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_RS_EIGHT_H
#define PRA_UI_RS_EIGHT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_RS8_CNT (8.0)
#define PRA_UI_RS8_BF (1.0)
#define PRA_UI_RS8_OK (1.0)

typedef struct PraUiRs8Metrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiRs8Metrics;

PraUiRs8Metrics pra_ui_rs_8_evaluate(double alpha, double beta, double gamma);
double pra_ui_rs_8_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_rs_8_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_RS_EIGHT_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_PA_EPOCH_H
#define PRA_UI_PA_EPOCH_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_EPC_MAX_WAIT (500.0)
#define PRA_UI_EPC_STEP (1.0)
#define PRA_UI_EPC_OK (1.0)

typedef struct PraUiPaEpcMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiPaEpcMetrics;

PraUiPaEpcMetrics pra_ui_pa_epc_evaluate(double alpha, double beta, double gamma);
double pra_ui_pa_epc_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_pa_epc_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_PA_EPOCH_H */

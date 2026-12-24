/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_ADS_TIMER_H
#define PRA_UI_ADS_TIMER_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_AD_SKIP_S (30.0)
#define PRA_UI_AD_AUTO_S (120.0)
#define PRA_UI_AD_HZ (60.0)

typedef struct PraUiAdTmrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiAdTmrMetrics;

PraUiAdTmrMetrics pra_ui_ad_tmr_evaluate(double alpha, double beta, double gamma);
double pra_ui_ad_tmr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_ad_tmr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_ADS_TIMER_H */

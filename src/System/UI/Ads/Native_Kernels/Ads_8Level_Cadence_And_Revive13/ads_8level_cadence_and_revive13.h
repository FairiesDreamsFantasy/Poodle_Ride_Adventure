/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UI_ADS_CADENCE_H
#define PRA_UI_ADS_CADENCE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UI_AD_INT (8.0)
#define PRA_UI_AD_REV13 (13.0)
#define PRA_UI_AD_SAFE (1.0)

typedef struct PraUiAdCadMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUiAdCadMetrics;

PraUiAdCadMetrics pra_ui_ad_cad_evaluate(double alpha, double beta, double gamma);
double pra_ui_ad_cad_accum_window(const double *samples, uint32_t count, double weight);
bool pra_ui_ad_cad_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UI_ADS_CADENCE_H */

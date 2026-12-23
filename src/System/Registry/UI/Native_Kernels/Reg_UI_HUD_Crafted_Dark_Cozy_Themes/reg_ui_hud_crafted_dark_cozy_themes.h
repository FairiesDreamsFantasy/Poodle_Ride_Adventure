/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_UI_HUD_H
#define PRA_REG_UI_HUD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_UH_VAR (5.0)
#define PRA_REG_UH_ABV (1.0)
#define PRA_REG_UH_V (997.0)

typedef struct PraRegUiHudMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegUiHudMetrics;

PraRegUiHudMetrics pra_reg_ui_hud_evaluate(double alpha, double beta, double gamma);
double pra_reg_ui_hud_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ui_hud_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_UI_HUD_H */

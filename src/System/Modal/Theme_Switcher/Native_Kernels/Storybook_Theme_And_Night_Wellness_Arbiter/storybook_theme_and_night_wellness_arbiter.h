/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MOD_THEME_SW_H
#define PRA_MOD_THEME_SW_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MOD_THM_NIGHT_S (16.0)
#define PRA_MOD_THM_NIGHT_E (3.0)
#define PRA_MOD_THM_MODES (3.0)

typedef struct PraModThmMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraModThmMetrics;

PraModThmMetrics pra_mod_thm_evaluate(double alpha, double beta, double gamma);
double pra_mod_thm_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mod_thm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MOD_THEME_SW_H */

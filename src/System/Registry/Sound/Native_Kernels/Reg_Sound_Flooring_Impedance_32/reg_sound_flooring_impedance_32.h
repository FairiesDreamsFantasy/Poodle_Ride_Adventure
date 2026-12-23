/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_SND_FLOOR_H
#define PRA_REG_SND_FLOOR_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_SFL_CNT (32.0)
#define PRA_REG_SFL_FR (0.62)
#define PRA_REG_SFL_RR (0.38)

typedef struct PraRegSndFlrMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegSndFlrMetrics;

PraRegSndFlrMetrics pra_reg_snd_flr_evaluate(double alpha, double beta, double gamma);
double pra_reg_snd_flr_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_snd_flr_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_SND_FLOOR_H */

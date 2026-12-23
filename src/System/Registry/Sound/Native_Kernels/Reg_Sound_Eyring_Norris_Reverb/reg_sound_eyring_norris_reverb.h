/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_SND_REVERB_H
#define PRA_REG_SND_REVERB_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_SRV_EYR (0.161)
#define PRA_REG_SRV_DRY (0.0)
#define PRA_REG_SRV_OK (1.0)

typedef struct PraRegSndRvbMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegSndRvbMetrics;

PraRegSndRvbMetrics pra_reg_snd_rvb_evaluate(double alpha, double beta, double gamma);
double pra_reg_snd_rvb_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_snd_rvb_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_SND_REVERB_H */

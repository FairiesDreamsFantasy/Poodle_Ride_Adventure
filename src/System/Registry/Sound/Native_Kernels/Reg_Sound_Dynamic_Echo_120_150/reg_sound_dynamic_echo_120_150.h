/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_SND_ECHO_H
#define PRA_REG_SND_ECHO_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_SEC_ANN (120.0)
#define PRA_REG_SEC_CRFT (150.0)
#define PRA_REG_SEC_OK (1.0)

typedef struct PraRegSndEchMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegSndEchMetrics;

PraRegSndEchMetrics pra_reg_snd_ech_evaluate(double alpha, double beta, double gamma);
double pra_reg_snd_ech_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_snd_ech_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_SND_ECHO_H */

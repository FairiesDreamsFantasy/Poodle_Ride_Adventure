/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_SND_PET_H
#define PRA_REG_SND_PET_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_SPT_A4 (1.040)
#define PRA_REG_SPT_A5 (1.050)
#define PRA_REG_SPT_OK (1.0)

typedef struct PraRegSndPetMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegSndPetMetrics;

PraRegSndPetMetrics pra_reg_snd_pet_evaluate(double alpha, double beta, double gamma);
double pra_reg_snd_pet_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_snd_pet_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_SND_PET_H */

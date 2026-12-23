/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_SND_JUMP_H
#define PRA_REG_SND_JUMP_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_SJP_VAR (3.0)
#define PRA_REG_SJP_IMM (1.0)
#define PRA_REG_SJP_OK (1.0)

typedef struct PraRegSndJmpMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegSndJmpMetrics;

PraRegSndJmpMetrics pra_reg_snd_jmp_evaluate(double alpha, double beta, double gamma);
double pra_reg_snd_jmp_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_snd_jmp_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_SND_JUMP_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_IDX_BOT_H
#define PRA_IDX_BOT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_IDX_BOT_ALPHA_CONST (0.0)
#define PRA_IDX_BOT_BETA_CONST (1.0)
#define PRA_IDX_BOT_GAMMA_CONST (19.5)

typedef struct PraIdxBotMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraIdxBotMetrics;

PraIdxBotMetrics pra_idx_bot_evaluate(double alpha, double beta, double gamma);
double pra_idx_bot_accum_window(const double *samples, uint32_t count, double weight);
bool pra_idx_bot_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_IDX_BOT_H */

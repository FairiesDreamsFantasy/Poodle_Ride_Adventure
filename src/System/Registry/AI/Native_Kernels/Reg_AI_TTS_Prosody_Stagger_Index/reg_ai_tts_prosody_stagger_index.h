/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AI_TTS_H
#define PRA_REG_AI_TTS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_AIT_STAG (180.0)
#define PRA_REG_AIT_RATE (1.0)
#define PRA_REG_AIT_OK (1.0)

typedef struct PraRegAiTtsMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegAiTtsMetrics;

PraRegAiTtsMetrics pra_reg_ai_tts_evaluate(double alpha, double beta, double gamma);
double pra_reg_ai_tts_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ai_tts_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AI_TTS_H */

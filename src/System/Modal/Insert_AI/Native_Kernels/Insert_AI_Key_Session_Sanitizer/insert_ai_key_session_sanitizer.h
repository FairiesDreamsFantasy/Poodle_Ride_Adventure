/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MOD_INSERT_AI_H
#define PRA_MOD_INSERT_AI_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MOD_IAI_MIN_LEN (32.0)
#define PRA_MOD_IAI_MAX_LEN (128.0)
#define PRA_MOD_IAI_TTL (3600.0)

typedef struct PraModIaiMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraModIaiMetrics;

PraModIaiMetrics pra_mod_iai_evaluate(double alpha, double beta, double gamma);
double pra_mod_iai_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mod_iai_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MOD_INSERT_AI_H */

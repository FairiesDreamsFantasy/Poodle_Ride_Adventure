/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_AR_ALLISON_H
#define PRA_REG_AR_ALLISON_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_ARA_LEN (20000.0)
#define PRA_REG_ARA_ENC (10000.0)
#define PRA_REG_ARA_R (1000.0)

typedef struct PraRegArAlnMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegArAlnMetrics;

PraRegArAlnMetrics pra_reg_ar_aln_evaluate(double alpha, double beta, double gamma);
double pra_reg_ar_aln_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ar_aln_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_AR_ALLISON_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_AUT_SEQ_H
#define PRA_AUT_SEQ_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_AUT_SEQ_ALPHA_CONST (16.0)
#define PRA_AUT_SEQ_BETA_CONST (4.0)
#define PRA_AUT_SEQ_GAMMA_CONST (10.0)

typedef struct PraAutSeqMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraAutSeqMetrics;

PraAutSeqMetrics pra_aut_seq_evaluate(double alpha, double beta, double gamma);
double pra_aut_seq_accum_window(const double *samples, uint32_t count, double weight);
bool pra_aut_seq_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_AUT_SEQ_H */

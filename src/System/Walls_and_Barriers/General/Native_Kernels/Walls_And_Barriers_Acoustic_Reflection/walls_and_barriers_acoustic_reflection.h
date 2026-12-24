/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_WAL_GEN_H
#define PRA_WAL_GEN_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_WAL_GEN_ALPHA_CONST (1320.0)
#define PRA_WAL_GEN_BETA_CONST (19.5)
#define PRA_WAL_GEN_GAMMA_CONST (30.0)

typedef struct PraWalGenMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraWalGenMetrics;

PraWalGenMetrics pra_wal_gen_evaluate(double alpha, double beta, double gamma);
double pra_wal_gen_accum_window(const double *samples, uint32_t count, double weight);
bool pra_wal_gen_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_WAL_GEN_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_STT_IDB_H
#define PRA_STT_IDB_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_STT_IDB_ALPHA_CONST (8.0)
#define PRA_STT_IDB_BETA_CONST (3.0)
#define PRA_STT_IDB_GAMMA_CONST (32.0)

typedef struct PraSttIdbMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSttIdbMetrics;

PraSttIdbMetrics pra_stt_idb_evaluate(double alpha, double beta, double gamma);
double pra_stt_idb_accum_window(const double *samples, uint32_t count, double weight);
bool pra_stt_idb_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_STT_IDB_H */

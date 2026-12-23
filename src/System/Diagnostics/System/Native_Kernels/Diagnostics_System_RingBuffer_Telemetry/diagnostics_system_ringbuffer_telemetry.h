/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_DGN_SYS_H
#define PRA_DGN_SYS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_DGN_SYS_ALPHA_CONST (2000.0)
#define PRA_DGN_SYS_BETA_CONST (16.6667)
#define PRA_DGN_SYS_GAMMA_CONST (4.0)

typedef struct PraDgnSysMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraDgnSysMetrics;

PraDgnSysMetrics pra_dgn_sys_evaluate(double alpha, double beta, double gamma);
double pra_dgn_sys_accum_window(const double *samples, uint32_t count, double weight);
bool pra_dgn_sys_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_DGN_SYS_H */

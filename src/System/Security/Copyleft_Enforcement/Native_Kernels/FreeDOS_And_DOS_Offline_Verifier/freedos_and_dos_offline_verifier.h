/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_FREEDOS_H
#define PRA_SEC_FREEDOS_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_DOS_DRV (26.0)
#define PRA_SEC_DOS_BAT (1.0)
#define PRA_SEC_DOS_OK (1.0)

typedef struct PraSecDosMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecDosMetrics;

PraSecDosMetrics pra_sec_dos_evaluate(double alpha, double beta, double gamma);
double pra_sec_dos_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_dos_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_FREEDOS_H */

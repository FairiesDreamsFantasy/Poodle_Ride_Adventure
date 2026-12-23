/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_MOD_OFF_ISO_H
#define PRA_MOD_OFF_ISO_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_MOD_ISO_SEC_B (2048.0)
#define PRA_MOD_ISO_PAD (16.0)
#define PRA_MOD_ISO_OK (1.0)

typedef struct PraModOffIsoMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraModOffIsoMetrics;

PraModOffIsoMetrics pra_mod_off_iso_evaluate(double alpha, double beta, double gamma);
double pra_mod_off_iso_accum_window(const double *samples, uint32_t count, double weight);
bool pra_mod_off_iso_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_MOD_OFF_ISO_H */

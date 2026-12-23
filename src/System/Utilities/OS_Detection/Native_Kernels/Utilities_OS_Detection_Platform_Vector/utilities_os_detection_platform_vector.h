/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_UTL_OSD_H
#define PRA_UTL_OSD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_UTL_OSD_ALPHA_CONST (3.0)
#define PRA_UTL_OSD_BETA_CONST (2.0)
#define PRA_UTL_OSD_GAMMA_CONST (1.0)

typedef struct PraUtlOsdMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraUtlOsdMetrics;

PraUtlOsdMetrics pra_utl_osd_evaluate(double alpha, double beta, double gamma);
double pra_utl_osd_accum_window(const double *samples, uint32_t count, double weight);
bool pra_utl_osd_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_UTL_OSD_H */

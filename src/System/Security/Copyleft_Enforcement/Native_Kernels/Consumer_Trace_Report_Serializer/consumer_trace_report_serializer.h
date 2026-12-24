/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_SEC_TRACE_RPT_H
#define PRA_SEC_TRACE_RPT_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_SEC_RPT_MAX (512.0)
#define PRA_SEC_RPT_PII (0.0)
#define PRA_SEC_RPT_OK (1.0)

typedef struct PraSecRptMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraSecRptMetrics;

PraSecRptMetrics pra_sec_rpt_evaluate(double alpha, double beta, double gamma);
double pra_sec_rpt_accum_window(const double *samples, uint32_t count, double weight);
bool pra_sec_rpt_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_SEC_TRACE_RPT_H */

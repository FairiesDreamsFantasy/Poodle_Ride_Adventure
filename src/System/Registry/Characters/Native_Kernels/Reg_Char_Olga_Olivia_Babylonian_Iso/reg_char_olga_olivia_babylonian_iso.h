/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_OLGA_H
#define PRA_REG_CH_OLGA_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_COL_CRAF (0.0)
#define PRA_REG_COL_ISO (1.0)
#define PRA_REG_COL_WET (1.0)

typedef struct PraRegChOlgMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChOlgMetrics;

PraRegChOlgMetrics pra_reg_ch_olg_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_olg_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_olg_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_OLGA_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_ZEROFB_H
#define PRA_REG_CH_ZEROFB_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_CZF_NOFB (0.0)
#define PRA_REG_CZF_CORE (4.0)
#define PRA_REG_CZF_OK (1.0)

typedef struct PraRegChZfMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChZfMetrics;

PraRegChZfMetrics pra_reg_ch_zf_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_zf_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_zf_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_ZEROFB_H */

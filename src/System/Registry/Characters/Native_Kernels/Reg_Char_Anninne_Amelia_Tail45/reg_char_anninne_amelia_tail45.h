/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_CH_ANNINNE_H
#define PRA_REG_CH_ANNINNE_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_CAN_TAIL (45.0)
#define PRA_REG_CAN_E1 (120.0)
#define PRA_REG_CAN_PET (1.040)

typedef struct PraRegChAnnMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegChAnnMetrics;

PraRegChAnnMetrics pra_reg_ch_ann_evaluate(double alpha, double beta, double gamma);
double pra_reg_ch_ann_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_ch_ann_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_CH_ANNINNE_H */

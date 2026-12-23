/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_REG_WLD_BIOME_H
#define PRA_REG_WLD_BIOME_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_REG_WB_EX (4.0)
#define PRA_REG_WB_STR (2.0)
#define PRA_REG_WB_OK (1.0)

typedef struct PraRegWldBioMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraRegWldBioMetrics;

PraRegWldBioMetrics pra_reg_wld_bio_evaluate(double alpha, double beta, double gamma);
double pra_reg_wld_bio_accum_window(const double *samples, uint32_t count, double weight);
bool pra_reg_wld_bio_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_REG_WLD_BIOME_H */

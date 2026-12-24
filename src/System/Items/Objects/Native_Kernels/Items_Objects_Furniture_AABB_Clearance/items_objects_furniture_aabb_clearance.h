/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_ITM_OBJ_H
#define PRA_ITM_OBJ_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_ITM_OBJ_ALPHA_CONST (35.0)
#define PRA_ITM_OBJ_BETA_CONST (200.0)
#define PRA_ITM_OBJ_GAMMA_CONST (4.0)

typedef struct PraItmObjMetrics {
    double primary_score;
    double damped_response;
    double normalized_margin;
    uint32_t signature_hash;
    bool compliant;
} PraItmObjMetrics;

PraItmObjMetrics pra_itm_obj_evaluate(double alpha, double beta, double gamma);
double pra_itm_obj_accum_window(const double *samples, uint32_t count, double weight);
bool pra_itm_obj_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_ITM_OBJ_H */

/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_ASM_THERMAL_H
#define PRA_BB_ASM_THERMAL_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_ASMT_ALPHA_MORTAR 1.1e-5
#define PRA_BB_ASMT_MAX_GAP_IN 0.375
#define PRA_BB_ASMT_SPAN_FT 40.0

typedef struct PraBbAsmtState {
    double thermal_strain_mm;
    double gap_margin_ratio;
    bool joint_within_tolerance;
} PraBbAsmtState;

PraBbAsmtState pra_bb_asmt_eval(double span_ft, double delta_temp_f, double joint_spacing_ft);
bool pra_bb_asmt_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_ASM_THERMAL_H */

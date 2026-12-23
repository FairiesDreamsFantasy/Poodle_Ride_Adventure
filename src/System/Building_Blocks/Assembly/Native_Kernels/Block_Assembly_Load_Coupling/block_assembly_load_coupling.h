/* SPDX-License-Identifier: GPL-3.0-or-later */
#ifndef PRA_BB_ASSEMBLY_LOAD_H
#define PRA_BB_ASSEMBLY_LOAD_H

#include <stdbool.h>
#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

#define PRA_BB_ASM_BRICK_W_FT 0.50
#define PRA_BB_ASM_MAX_COURSES 48.0
#define PRA_BB_ASM_GRAVITY 9.80665

typedef struct PraBbAsmState {
    double axial_stress_kpa;
    double overturn_safety;
    bool assembly_stable;
} PraBbAsmState;

PraBbAsmState pra_bb_asm_eval(double course_count, double block_mass_kg, double lateral_wind_kn);
bool pra_bb_asm_verify_invariants(void);

#ifdef __cplusplus
}
#endif

#endif /* PRA_BB_ASSEMBLY_LOAD_H */

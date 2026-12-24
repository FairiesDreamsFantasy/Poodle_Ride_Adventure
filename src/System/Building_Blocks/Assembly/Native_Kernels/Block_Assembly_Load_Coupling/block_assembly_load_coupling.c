/* SPDX-License-Identifier: GPL-3.0-or-later */
#include "block_assembly_load_coupling.h"

#include <math.h>

PraBbAsmState pra_bb_asm_eval(double course_count, double block_mass_kg, double lateral_wind_kn) {
    PraBbAsmState out;
    double n = course_count < 1.0 ? 1.0 : (course_count > PRA_BB_ASM_MAX_COURSES ? PRA_BB_ASM_MAX_COURSES : course_count);
    double m = block_mass_kg < 0.1 ? 0.1 : block_mass_kg;
    double wind = lateral_wind_kn < 0.0 ? 0.0 : lateral_wind_kn;
    double weight_kn = (n * m * PRA_BB_ASM_GRAVITY) / 1000.0;
    double contact_area_m2 = PRA_BB_ASM_BRICK_W_FT * 0.3048 * 0.10;
    out.axial_stress_kpa = weight_kn / contact_area_m2;
    double stabilizing = weight_kn * (PRA_BB_ASM_BRICK_W_FT * 0.5);
    double overturning = wind * (n * 0.10) + 1e-6;
    out.overturn_safety = stabilizing / overturning;
    out.assembly_stable = (out.axial_stress_kpa < 4500.0) && (out.overturn_safety >= 1.5);
    return out;
}

bool pra_bb_asm_verify_invariants(void) {
    PraBbAsmState p = pra_bb_asm_eval(12.0, 2.4, 0.02);
    return p.assembly_stable && p.axial_stress_kpa > 1.0 && p.overturn_safety >= 1.5;
}

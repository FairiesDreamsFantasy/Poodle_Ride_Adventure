# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_ASM_BRICK_W_FT: float = 0.50
PRA_BB_ASM_MAX_COURSES: float = 48.0
PRA_BB_ASM_GRAVITY: float = 9.80665


@dataclass(frozen=True)
class PraBbAsmState:
    axial_stress_kpa: float
    overturn_safety: float
    assembly_stable: bool


def pra_bb_asm_eval(course_count: float, block_mass_kg: float, lateral_wind_kn: float) -> PraBbAsmState:
    n = max(1.0, min(PRA_BB_ASM_MAX_COURSES, course_count))
    m = (0.1) if (block_mass_kg < 0.1) else (block_mass_kg)
    wind = (0.0) if (lateral_wind_kn < 0.0) else (lateral_wind_kn)
    weight_kn = (n * m * PRA_BB_ASM_GRAVITY) / 1000.0
    contact_area_m2 = PRA_BB_ASM_BRICK_W_FT * 0.3048 * 0.10
    axial_stress_kpa = weight_kn / contact_area_m2
    stabilizing = weight_kn * (PRA_BB_ASM_BRICK_W_FT * 0.5)
    overturning = wind * (n * 0.10) + 1e-6
    overturn_safety = stabilizing / overturning
    assembly_stable = (axial_stress_kpa < 4500.0) and (overturn_safety >= 1.5)
    return PraBbAsmState(axial_stress_kpa=axial_stress_kpa, overturn_safety=overturn_safety, assembly_stable=assembly_stable)


def pra_bb_asm_verify_invariants() -> bool:
    p = pra_bb_asm_eval(12.0, 2.4, 0.02)
    return p.assembly_stable and p.axial_stress_kpa > 1.0 and p.overturn_safety >= 1.5

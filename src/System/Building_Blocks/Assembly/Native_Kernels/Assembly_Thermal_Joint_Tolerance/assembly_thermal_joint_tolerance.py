# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_ASMT_ALPHA_MORTAR: float = 1.1e-5
PRA_BB_ASMT_MAX_GAP_IN: float = 0.375
PRA_BB_ASMT_SPAN_FT: float = 40.0


@dataclass(frozen=True)
class PraBbAsmtState:
    thermal_strain_mm: float
    gap_margin_ratio: float
    joint_within_tolerance: bool


def pra_bb_asmt_eval(span_ft: float, delta_temp_f: float, joint_spacing_ft: float) -> PraBbAsmtState:
    L_mm = max(1.0, span_ft) * 304.8
    dT_c = delta_temp_f * (5.0 / 9.0)
    thermal_strain_mm = abs(L_mm * PRA_BB_ASMT_ALPHA_MORTAR * dT_c)
    max_gap_mm = PRA_BB_ASMT_MAX_GAP_IN * 25.4
    gap_margin_ratio = max_gap_mm / (thermal_strain_mm + 1e-6)
    joint_within_tolerance = (joint_spacing_ft <= 60.0) and (gap_margin_ratio >= 1.25)
    return PraBbAsmtState(thermal_strain_mm=thermal_strain_mm, gap_margin_ratio=gap_margin_ratio, joint_within_tolerance=joint_within_tolerance)


def pra_bb_asmt_verify_invariants() -> bool:
    p = pra_bb_asmt_eval(40.0, 65.0, 40.0)
    return p.joint_within_tolerance and p.thermal_strain_mm > 1.0

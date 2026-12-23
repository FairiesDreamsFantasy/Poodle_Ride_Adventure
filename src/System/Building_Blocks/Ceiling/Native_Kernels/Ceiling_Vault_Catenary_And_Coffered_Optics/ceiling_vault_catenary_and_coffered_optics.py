# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_CLG_BASE_H_FT: float = 10.0
PRA_BB_CLG_VAULT_RISE_FT: float = 4.0
PRA_BB_CLG_COFFER_GRID: float = 4.0


@dataclass(frozen=True)
class PraBbClgVltState:
    catenary_z_ft: float
    aspect_lux_factor: float
    vault_clearance_ok: bool


def pra_bb_clg_vlt_eval(norm_x_01: float, vault_rise_ft: float, panel_depth_ft: float) -> PraBbClgVltState:
    nx = max(-1.0, min(1.0, norm_x_01))
    vr = (0.0) if (vault_rise_ft < 0.0) else (vault_rise_ft)
    catenary_z_ft = PRA_BB_CLG_BASE_H_FT + vr * (1.0 - nx * nx)
    aspect_lux_factor = 0.85 + 0.10 * (1.0 - nx * nx) - panel_depth_ft * 0.02
    vault_clearance_ok = catenary_z_ft >= PRA_BB_CLG_BASE_H_FT and aspect_lux_factor > 0.5
    return PraBbClgVltState(catenary_z_ft=catenary_z_ft, aspect_lux_factor=aspect_lux_factor, vault_clearance_ok=vault_clearance_ok)


def pra_bb_clg_vlt_verify_invariants() -> bool:
    p = pra_bb_clg_vlt_eval(0.0, 4.0, 0.5)
    return p.vault_clearance_ok and abs(p.catenary_z_ft - 14.0) < 1e-6

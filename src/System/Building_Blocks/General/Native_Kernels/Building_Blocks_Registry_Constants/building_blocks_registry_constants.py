# SPDX-License-Identifier: GPL-3.0-or-later
import math
from dataclasses import dataclass

PRA_BB_GEN_GLASS_UNIT_FT: float = 1.0
PRA_BB_GEN_BRASS_BAR_H_FT: float = 10.0
PRA_BB_GEN_MARBLE_TILE_FT: float = 4.0


@dataclass(frozen=True)
class PraBbGenState:
    volume_ft3: float
    surface_area_ft2: float
    dimensions_valid: bool


def pra_bb_gen_eval(width_ft: float, height_ft: float, depth_ft: float) -> PraBbGenState:
    w = (0.0) if (width_ft < 0.0) else (width_ft)
    h = (0.0) if (height_ft < 0.0) else (height_ft)
    d = (0.0) if (depth_ft < 0.0) else (depth_ft)
    volume_ft3 = w * h * d
    surface_area_ft2 = 2.0 * (w * h + w * d + h * d)
    dimensions_valid = (w > 0.0) and (h > 0.0) and (d > 0.0)
    return PraBbGenState(volume_ft3=volume_ft3, surface_area_ft2=surface_area_ft2, dimensions_valid=dimensions_valid)


def pra_bb_gen_verify_invariants() -> bool:
    p = pra_bb_gen_eval(4.0, 8.0, 0.2)
    return p.dimensions_valid and abs(p.volume_ft3 - 6.4) < 1e-6

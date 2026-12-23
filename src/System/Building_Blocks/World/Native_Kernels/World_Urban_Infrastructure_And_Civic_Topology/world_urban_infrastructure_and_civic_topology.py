# SPDX-License-Identifier: GPL-3.0-or-later
from dataclasses import dataclass

PRA_BB_WLD_SIDEWALK_MIN_FT: float = 8.0
PRA_BB_WLD_CROSSWALK_FT: float = 24.0
PRA_BB_WLD_MANOR_BLOCK_FT: float = 400.0


@dataclass(frozen=True)
class PraBbWldUrbState:
    block_perimeter_ft: float
    ped_density_per_ft2: float
    civic_walkable: bool


def pra_bb_wld_urb_eval(block_width_ft: float, sidewalk_w_ft: float, pedestrian_count: float) -> PraBbWldUrbState:
    bw = max(20.0, block_width_ft)
    sw = max(2.0, sidewalk_w_ft)
    block_perimeter_ft = 4.0 * bw
    ped_density_per_ft2 = max(0.0, pedestrian_count) / (block_perimeter_ft * sw)
    civic_walkable = (sw >= PRA_BB_WLD_SIDEWALK_MIN_FT) and (ped_density_per_ft2 < 0.25)
    return PraBbWldUrbState(block_perimeter_ft=block_perimeter_ft, ped_density_per_ft2=ped_density_per_ft2, civic_walkable=civic_walkable)


def pra_bb_wld_urb_verify_invariants() -> bool:
    p = pra_bb_wld_urb_eval(400.0, 10.0, 80.0)
    return p.civic_walkable and abs(p.block_perimeter_ft - 1600.0) < 1e-6

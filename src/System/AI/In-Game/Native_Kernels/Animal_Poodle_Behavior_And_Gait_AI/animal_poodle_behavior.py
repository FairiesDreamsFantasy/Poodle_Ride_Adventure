# SPDX-License-Identifier: GPL-3.0-or-later
"""Animal Poodle Behavior AI: Zero-Fallback Identity, Gait Cadence & Babylonian Isolation."""

from dataclasses import dataclass
from enum import IntEnum
import math
from typing import Optional, Tuple


class PoodleId(IntEnum):
    ABIGAY = 0
    ANNINNE_AMELIA = 1
    DYMOND = 2
    ABIGAIL = 3
    CLASSIC_WHITE_A = 4
    CLASSIC_WHITE_AA = 5
    OLGA_OLIVIA = 6
    PRISCILLA = 7


class PoodleLineage(IntEnum):
    CRAFTED = 0
    CLASSIC = 1
    BABYLONIAN = 2


class NoseStandard(IntEnum):
    WARM_DRY_STD_A = 0
    COLD_WET_STD_C = 1


class GaitAction(IntEnum):
    IDLE = 0
    NYHABINGHI_VERY_SLOW = 1
    NYHABINGHI_SLOW = 2
    TROT = 3
    GALLOP_123 = 4
    STANDING_JUMP = 5
    RUNNING_JUMP = 6
    BABYLONIAN_JERKY = 7


@dataclass(frozen=True)
class PoodleSpec:
    poodle_id: PoodleId
    lineage: PoodleLineage
    nose: NoseStandard
    bark_base_gain: float
    petting_gain: float
    gallop_period_ms: float
    echo_early_ms: float
    echo_late_ms: float
    tail_angle_deg: float
    uses_crafted_gallop: bool
    uses_crafted_jump: bool
    defaults_to_bow_bark: bool


@dataclass(frozen=True)
class BehaviorInput:
    poodle_id: PoodleId
    speed_fps: float
    stamina_0_to_1: float = 1.0
    jump_requested: bool = False
    collar_grasped: bool = False
    being_petted: bool = False
    base_y_px: float = 0.0
    poodle_y_offset: float = 0.0
    rider_y_offset: float = 0.0
    tick_index: int = 0


@dataclass(frozen=True)
class BehaviorDecision:
    gait: GaitAction
    active_period_ms: float
    head_y_px: float
    torso_y_px: float
    tail_angle_deg: float
    petting_audio_gain: float
    chaotic_jitter_px: float
    allow_crafted_jump_synth: bool
    allow_elegant_gallop_synth: bool


SPECS = {
    PoodleId.ABIGAY: PoodleSpec(PoodleId.ABIGAY, PoodleLineage.CRAFTED, NoseStandard.WARM_DRY_STD_A, 0.5125, 1.040, 400.0, 150.0, 300.0, 35.0, True, True, True),
    PoodleId.ANNINNE_AMELIA: PoodleSpec(PoodleId.ANNINNE_AMELIA, PoodleLineage.CRAFTED, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.040, 400.0, 120.0, 250.0, 45.0, True, True, True),
    PoodleId.DYMOND: PoodleSpec(PoodleId.DYMOND, PoodleLineage.CRAFTED, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.040, 400.0, 150.0, 300.0, 38.0, True, True, True),
    PoodleId.ABIGAIL: PoodleSpec(PoodleId.ABIGAIL, PoodleLineage.CRAFTED, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.050, 300.0, 150.0, 300.0, 36.0, True, True, True),
    PoodleId.CLASSIC_WHITE_A: PoodleSpec(PoodleId.CLASSIC_WHITE_A, PoodleLineage.CLASSIC, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.000, 400.0, 150.0, 300.0, 30.0, True, True, False),
    PoodleId.CLASSIC_WHITE_AA: PoodleSpec(PoodleId.CLASSIC_WHITE_AA, PoodleLineage.CLASSIC, NoseStandard.WARM_DRY_STD_A, 0.5000, 1.000, 300.0, 150.0, 300.0, 30.0, True, True, False),
    PoodleId.OLGA_OLIVIA: PoodleSpec(PoodleId.OLGA_OLIVIA, PoodleLineage.BABYLONIAN, NoseStandard.COLD_WET_STD_C, 0.3500, 0.800, 0.0, 0.0, 0.0, 12.0, False, False, False),
    PoodleId.PRISCILLA: PoodleSpec(PoodleId.PRISCILLA, PoodleLineage.BABYLONIAN, NoseStandard.COLD_WET_STD_C, 0.3500, 0.800, 0.0, 0.0, 0.0, 12.0, False, False, False),
}


def is_babylonian(poodle_id: PoodleId) -> bool:
    return poodle_id in (PoodleId.OLGA_OLIVIA, PoodleId.PRISCILLA)


def lookup_spec(poodle_id: PoodleId) -> Optional[PoodleSpec]:
    return SPECS.get(poodle_id)


def head_y_stable(base_y_px: float, poodle_y_offset: float, rider_y_offset: float) -> float:
    _ = rider_y_offset
    by = base_y_px if math.isfinite(base_y_px) else 0.0
    py = poodle_y_offset if math.isfinite(poodle_y_offset) else 0.0
    return by + py


def _babylonian_jitter(tick: int) -> float:
    x = ((tick * 2654435761) & 0xFFFFFFFF) ^ 0x9E3779B9
    x ^= x >> 16
    return ((x & 15) - 7) * 0.85


def gallop_beat_phase(elapsed_ms: float, period_ms: float) -> Tuple[float, int]:
    if not (math.isfinite(elapsed_ms) and math.isfinite(period_ms)) or period_ms <= 0.0:
        return 0.0, 0
    cycle = period_ms * 3.0
    t = elapsed_ms % cycle
    beat = min(3, int(math.floor(t / period_ms)) + 1)
    return t / cycle, beat


def decide_behavior(inp: BehaviorInput) -> BehaviorDecision:
    spec = lookup_spec(inp.poodle_id)
    if spec is None:
        return BehaviorDecision(GaitAction.IDLE, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0, False, False)

    speed = inp.speed_fps if math.isfinite(inp.speed_fps) and inp.speed_fps > 0.0 else 0.0
    base_y = inp.base_y_px if math.isfinite(inp.base_y_px) else 0.0
    poodle_y = inp.poodle_y_offset if math.isfinite(inp.poodle_y_offset) else 0.0
    rider_y = inp.rider_y_offset if math.isfinite(inp.rider_y_offset) else 0.0
    pet_gain = spec.petting_gain if inp.being_petted else 0.0

    if spec.lineage == PoodleLineage.BABYLONIAN:
        jitter = _babylonian_jitter(inp.tick_index) if speed > 0.1 else 0.0
        return BehaviorDecision(
            GaitAction.BABYLONIAN_JERKY if speed > 0.1 else GaitAction.IDLE,
            0.0, base_y + poodle_y + jitter, base_y + poodle_y + rider_y * 0.5,
            spec.tail_angle_deg, pet_gain, jitter, False, False,
        )

    head_y = head_y_stable(base_y, poodle_y, rider_y)
    torso_y = base_y + poodle_y + (rider_y * 0.35 if inp.collar_grasped else rider_y * 0.20)

    if inp.jump_requested and spec.uses_crafted_jump:
        return BehaviorDecision(
            GaitAction.RUNNING_JUMP if speed >= 8.0 else GaitAction.STANDING_JUMP,
            spec.gallop_period_ms, head_y, torso_y, spec.tail_angle_deg, pet_gain, 0.0,
            True, spec.uses_crafted_gallop,
        )

    if speed < 0.25:
        gait, period = GaitAction.IDLE, 0.0
    elif speed < 2.2:
        gait, period = GaitAction.NYHABINGHI_VERY_SLOW, 920.0
    elif speed < 4.8:
        gait, period = GaitAction.NYHABINGHI_SLOW, 680.0
    elif speed < 9.5 or inp.stamina_0_to_1 < 0.12:
        gait, period = GaitAction.TROT, 480.0
    else:
        gait, period = GaitAction.GALLOP_123, spec.gallop_period_ms

    return BehaviorDecision(
        gait, period, head_y, torso_y, spec.tail_angle_deg, pet_gain, 0.0,
        spec.uses_crafted_jump, spec.uses_crafted_gallop,
    )

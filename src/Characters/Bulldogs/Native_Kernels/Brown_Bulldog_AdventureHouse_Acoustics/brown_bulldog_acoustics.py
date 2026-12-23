# SPDX-License-Identifier: GPL-3.0-or-later
from dataclasses import dataclass

PRA_BLD_HEIGHT_INCHES: float = 15.0
PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT: float = 200.0
PRA_BLD_DOOR_THRESHOLD_MIN_FT: float = 30.0
PRA_BLD_DOOR_THRESHOLD_MAX_FT: float = 40.0


@dataclass(frozen=True)
class PraBldNpcAcousticProfile:
    shoulder_height_ft: float
    chest_bark_f0_hz: float
    throat_formant_hz: float
    nose_moisture_wet_01: float
    nose_specular_glint: float
    tea_room_y200_path_clear: bool
    separate_from_poodle_bow: bool


def pra_bld_brown_eval_npc(
    npc_y_ft: float,
    excitation_01: float,
    room_absorption_alpha: float,
) -> PraBldNpcAcousticProfile:
    exc = max(0.0, min(1.0, excitation_01))
    alpha = max(0.05, min(0.98, room_absorption_alpha))

    return PraBldNpcAcousticProfile(
        shoulder_height_ft=PRA_BLD_HEIGHT_INCHES / 12.0,
        chest_bark_f0_hz=320.0 + exc * 45.0,
        throat_formant_hz=640.0 + exc * 90.0,
        nose_moisture_wet_01=0.88,
        nose_specular_glint=0.82 * (1.0 - alpha * 0.15),
        tea_room_y200_path_clear=abs(npc_y_ft - PRA_BLD_TEA_ROOM_CORRIDOR_Y_FT) >= 18.0,
        separate_from_poodle_bow=True,
    )


def pra_bld_brown_verify_invariants() -> bool:
    sample = pra_bld_brown_eval_npc(150.0, 0.5, 0.25)
    return (
        abs(PRA_BLD_HEIGHT_INCHES - 15.0) <= 1e-9
        and sample.separate_from_poodle_bow
        and sample.tea_room_y200_path_clear
        and sample.nose_moisture_wet_01 >= 0.8
    )

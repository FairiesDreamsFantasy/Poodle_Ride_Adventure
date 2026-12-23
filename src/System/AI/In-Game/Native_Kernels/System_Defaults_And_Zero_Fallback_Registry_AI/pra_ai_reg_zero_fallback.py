# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — System Defaults & Zero-Fallback Registry AI (Python 3)."""

from __future__ import annotations

import struct
from dataclasses import dataclass
from enum import IntEnum
from typing import Dict, Optional

FNV_OFFSET_BASIS = 14695981039346656037
FNV_PRIME = 1099511628211
FNV_MASK = 0xFFFFFFFFFFFFFFFF


class CharacterId(IntEnum):
    NONE = 0
    ABIGAY = 1
    ANNINNE_AMELIA = 2
    DYMOND = 3
    ABIGAIL = 4
    CLASSIC_WHITE_A = 5
    CLASSIC_WHITE_AA = 6
    OLGA_OLIVIA = 7
    PRISCILLA = 8


class Lineage(IntEnum):
    CRAFTED_PRIMARY = 1
    CRAFTED_ALLY = 2
    CLASSIC_WHITE = 3
    BABYLONIAN = 4


class BarkPreference(IntEnum):
    DEFAULT_BOW = 0
    CLASSIC = 1


class BarkRoute(IntEnum):
    INVALID = 0
    BOW = 1
    CLASSIC_A = 2
    CLASSIC_AA = 3
    BABYLONIAN = 4


class NoseStandard(IntEnum):
    WARM_DRY = 1
    COLD_WET = 2
    NONE = 3


@dataclass(frozen=True)
class CharacterProfile:
    char_id: CharacterId
    lineage: Lineage
    nose_standard: NoseStandard
    main_yip_gain: float
    petting_gain: float
    gallop_step_ms: float
    echo_delay_1_ms: float
    echo_delay_2_ms: float
    bow_pitch_scale: float
    tail_angle_deg: float
    head_locked_to_poodle: bool
    uses_crafted_jump: bool
    uses_elegant_gallop: bool
    uses_16_unit_step: bool
    is_babylonian: bool
    allows_bow_bark: bool
    classic_bark_route: BarkRoute


@dataclass(frozen=True)
class BarkResolution:
    ok: bool
    route: BarkRoute
    pitch_scale: float
    echo_delay_1_ms: float
    echo_delay_2_ms: float
    babylonian_isolated: bool


@dataclass(frozen=True)
class RegistryAuditReport:
    all_invariants_valid: bool
    crafted_count: int
    classic_count: int
    babylonian_count: int
    scientific_checksum: int


_EXPLICIT_PROFILES: Dict[CharacterId, CharacterProfile] = {
    CharacterId.ABIGAY: CharacterProfile(
        CharacterId.ABIGAY, Lineage.CRAFTED_PRIMARY, NoseStandard.WARM_DRY,
        0.5125, 1.040, 400.0, 150.0, 300.0, 1.000, 38.0,
        True, True, True, True, False, True, BarkRoute.CLASSIC_A,
    ),
    CharacterId.ANNINNE_AMELIA: CharacterProfile(
        CharacterId.ANNINNE_AMELIA, Lineage.CRAFTED_PRIMARY, NoseStandard.WARM_DRY,
        0.5000, 1.040, 400.0, 120.0, 250.0, 1.065, 45.0,
        True, True, True, True, False, True, BarkRoute.CLASSIC_A,
    ),
    CharacterId.DYMOND: CharacterProfile(
        CharacterId.DYMOND, Lineage.CRAFTED_PRIMARY, NoseStandard.WARM_DRY,
        0.5000, 1.040, 400.0, 150.0, 300.0, 0.940, 40.0,
        True, True, True, True, False, True, BarkRoute.CLASSIC_AA,
    ),
    CharacterId.ABIGAIL: CharacterProfile(
        CharacterId.ABIGAIL, Lineage.CRAFTED_ALLY, NoseStandard.WARM_DRY,
        0.5000, 1.050, 300.0, 150.0, 300.0, 1.115, 42.0,
        True, True, True, True, False, True, BarkRoute.CLASSIC_A,
    ),
    CharacterId.CLASSIC_WHITE_A: CharacterProfile(
        CharacterId.CLASSIC_WHITE_A, Lineage.CLASSIC_WHITE, NoseStandard.WARM_DRY,
        0.5000, 1.000, 400.0, 150.0, 300.0, 1.000, 35.0,
        True, True, True, True, False, False, BarkRoute.CLASSIC_A,
    ),
    CharacterId.CLASSIC_WHITE_AA: CharacterProfile(
        CharacterId.CLASSIC_WHITE_AA, Lineage.CLASSIC_WHITE, NoseStandard.WARM_DRY,
        0.5000, 1.000, 300.0, 150.0, 300.0, 1.000, 35.0,
        True, True, True, True, False, False, BarkRoute.CLASSIC_AA,
    ),
    CharacterId.OLGA_OLIVIA: CharacterProfile(
        CharacterId.OLGA_OLIVIA, Lineage.BABYLONIAN, NoseStandard.COLD_WET,
        0.0, 0.720, 0.0, 0.0, 0.0, 0.0, 0.0,
        False, False, False, False, True, False, BarkRoute.BABYLONIAN,
    ),
    CharacterId.PRISCILLA: CharacterProfile(
        CharacterId.PRISCILLA, Lineage.BABYLONIAN, NoseStandard.NONE,
        0.0, 0.650, 0.0, 0.0, 0.0, 0.0, 0.0,
        False, False, False, False, True, False, BarkRoute.BABYLONIAN,
    ),
}


def _fnv_mix(h: int, v: int) -> int:
    return ((h ^ (v & FNV_MASK)) * FNV_PRIME) & FNV_MASK


def _double_bits(val: float) -> int:
    return struct.unpack("<Q", struct.pack("<d", val))[0]


def lookup_profile(char_id: CharacterId) -> Optional[CharacterProfile]:
    """Zero-Fallback lookup: returns None for unknown IDs instead of a generic default."""
    return _EXPLICIT_PROFILES.get(char_id)


def resolve_bark_route(char_id: CharacterId, user_pref: BarkPreference) -> BarkResolution:
    prof = lookup_profile(char_id)
    if prof is None:
        return BarkResolution(False, BarkRoute.INVALID, 0.0, 0.0, 0.0, False)
    if prof.is_babylonian:
        return BarkResolution(True, BarkRoute.BABYLONIAN, 0.0, 0.0, 0.0, True)
    if prof.lineage == Lineage.CLASSIC_WHITE:
        return BarkResolution(
            True, prof.classic_bark_route, prof.bow_pitch_scale,
            prof.echo_delay_1_ms, prof.echo_delay_2_ms, False,
        )
    route = prof.classic_bark_route if user_pref == BarkPreference.CLASSIC else BarkRoute.BOW
    return BarkResolution(
        True, route, prof.bow_pitch_scale,
        prof.echo_delay_1_ms, prof.echo_delay_2_ms, False,
    )


def can_use_crafted_jump(char_id: CharacterId) -> bool:
    prof = lookup_profile(char_id)
    return prof is not None and prof.uses_crafted_jump and not prof.is_babylonian


def can_use_elegant_gallop(char_id: CharacterId) -> bool:
    prof = lookup_profile(char_id)
    return prof is not None and prof.uses_elegant_gallop and prof.uses_16_unit_step and not prof.is_babylonian


def validate_sky_ramp_width(width_feet: float) -> bool:
    return abs(width_feet - 19.5) <= 1e-6


def validate_abigay_yip_gain(gain: float) -> bool:
    return abs(gain - 0.5125) <= 1e-6


def validate_petting_gain(char_id: CharacterId, gain: float) -> bool:
    prof = lookup_profile(char_id)
    return prof is not None and abs(gain - prof.petting_gain) <= 1e-6


def profile_checksum(p: CharacterProfile) -> int:
    h = FNV_OFFSET_BASIS
    h = _fnv_mix(h, int(p.char_id))
    h = _fnv_mix(h, int(p.lineage))
    h = _fnv_mix(h, int(p.nose_standard))
    h = _fnv_mix(h, _double_bits(p.main_yip_gain))
    h = _fnv_mix(h, _double_bits(p.petting_gain))
    h = _fnv_mix(h, _double_bits(p.gallop_step_ms))
    h = _fnv_mix(h, _double_bits(p.echo_delay_1_ms))
    h = _fnv_mix(h, _double_bits(p.echo_delay_2_ms))
    h = _fnv_mix(h, _double_bits(p.bow_pitch_scale))
    h = _fnv_mix(h, _double_bits(p.tail_angle_deg))
    h = _fnv_mix(h, 1 if p.uses_crafted_jump else 0)
    h = _fnv_mix(h, 1 if p.is_babylonian else 0)
    return h


def audit_all_characters() -> RegistryAuditReport:
    valid = True
    crafted = 0
    classic = 0
    babylonian = 0
    h = FNV_OFFSET_BASIS
    for cid in (
        CharacterId.ABIGAY, CharacterId.ANNINNE_AMELIA, CharacterId.DYMOND, CharacterId.ABIGAIL,
        CharacterId.CLASSIC_WHITE_A, CharacterId.CLASSIC_WHITE_AA,
        CharacterId.OLGA_OLIVIA, CharacterId.PRISCILLA,
    ):
        prof = lookup_profile(cid)
        if prof is None:
            valid = False
            continue
        h = _fnv_mix(h, profile_checksum(prof))
        if prof.lineage in (Lineage.CRAFTED_PRIMARY, Lineage.CRAFTED_ALLY):
            crafted += 1
            if prof.nose_standard != NoseStandard.WARM_DRY or not prof.head_locked_to_poodle or not prof.allows_bow_bark:
                valid = False
        elif prof.lineage == Lineage.CLASSIC_WHITE:
            classic += 1
            br = resolve_bark_route(cid, BarkPreference.DEFAULT_BOW)
            if prof.allows_bow_bark or br.route == BarkRoute.BOW:
                valid = False
        elif prof.lineage == Lineage.BABYLONIAN:
            babylonian += 1
            if prof.uses_crafted_jump or prof.uses_elegant_gallop or prof.uses_16_unit_step or prof.allows_bow_bark:
                valid = False
    if lookup_profile(CharacterId.NONE) is not None:
        valid = False
    return RegistryAuditReport(valid, crafted, classic, babylonian, h)

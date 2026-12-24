# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum


class ResolvedRiderKey(IntEnum):
    UNKNOWN = -1
    FAIRY_RIDER = 0
    MARY = 1
    EDWARD = 2
    GEORGE_BLAKE = 3
    ANGELA_BLAKE = 4
    SEAN_WHITE = 5
    SHANNON_WHITE = 6
    FEMMY = 7
    PHILIP_UNCATEGORIZED = 8
    PRISCILLA_QUARANTINED = 99


@dataclass(frozen=True)
class RiderGuardVerdict:
    key: ResolvedRiderKey
    fnv1a_hash: int
    is_selectable: bool
    is_babylon_free: bool
    is_uncategorized_preserved: bool
    is_babylonian_quarantined: bool
    allow_primary_pov: bool
    allow_primary_mount: bool


_ALIAS_MAP: dict[str, ResolvedRiderKey] = {
    "fairy-rider": ResolvedRiderKey.FAIRY_RIDER,
    "fairy_rider": ResolvedRiderKey.FAIRY_RIDER,
    "fairy rider": ResolvedRiderKey.FAIRY_RIDER,
    "mary": ResolvedRiderKey.MARY,
    "edward": ResolvedRiderKey.EDWARD,
    "george": ResolvedRiderKey.GEORGE_BLAKE,
    "george_blake": ResolvedRiderKey.GEORGE_BLAKE,
    "george blake": ResolvedRiderKey.GEORGE_BLAKE,
    "angela": ResolvedRiderKey.ANGELA_BLAKE,
    "angela_blake": ResolvedRiderKey.ANGELA_BLAKE,
    "angela blake": ResolvedRiderKey.ANGELA_BLAKE,
    "sean": ResolvedRiderKey.SEAN_WHITE,
    "sean_white": ResolvedRiderKey.SEAN_WHITE,
    "sean white": ResolvedRiderKey.SEAN_WHITE,
    "shannon": ResolvedRiderKey.SHANNON_WHITE,
    "shannon_white": ResolvedRiderKey.SHANNON_WHITE,
    "shannon white": ResolvedRiderKey.SHANNON_WHITE,
    "femmy": ResolvedRiderKey.FEMMY,
    "philip": ResolvedRiderKey.PHILIP_UNCATEGORIZED,
    "priscilla": ResolvedRiderKey.PRISCILLA_QUARANTINED,
}


def fnv1a_ascii_lower(name: str) -> int:
    h = 14695981039346656037
    mask = 0xFFFFFFFFFFFFFFFF
    for ch in name.encode("utf-8", errors="ignore"):
        lc = ch + 32 if 65 <= ch <= 90 else ch
        h ^= lc
        h = (h * 1099511628211) & mask
    return h


def disambiguate(name_or_id: str | None) -> RiderGuardVerdict:
    if not name_or_id:
        return RiderGuardVerdict(
            ResolvedRiderKey.UNKNOWN,
            fnv1a_ascii_lower(""),
            False,
            False,
            False,
            False,
            False,
            False,
        )
    norm = name_or_id.strip().lower()
    h = fnv1a_ascii_lower(norm)
    key = _ALIAS_MAP.get(norm, ResolvedRiderKey.UNKNOWN)

    if key == ResolvedRiderKey.PHILIP_UNCATEGORIZED:
        return RiderGuardVerdict(key, h, True, False, True, False, True, True)
    if key == ResolvedRiderKey.PRISCILLA_QUARANTINED:
        return RiderGuardVerdict(key, h, False, False, False, True, False, False)
    if ResolvedRiderKey.FAIRY_RIDER <= key <= ResolvedRiderKey.FEMMY:
        return RiderGuardVerdict(key, h, True, True, False, False, True, True)
    return RiderGuardVerdict(ResolvedRiderKey.UNKNOWN, h, False, False, False, False, False, False)


def verify_isolation(verdict: RiderGuardVerdict) -> bool:
    if verdict.key == ResolvedRiderKey.PRISCILLA_QUARANTINED:
        return (
            verdict.is_babylonian_quarantined
            and not verdict.is_babylon_free
            and not verdict.allow_primary_pov
            and not verdict.allow_primary_mount
        )
    if verdict.key == ResolvedRiderKey.PHILIP_UNCATEGORIZED:
        return (
            verdict.is_uncategorized_preserved
            and not verdict.is_babylon_free
            and not verdict.is_babylonian_quarantined
        )
    if ResolvedRiderKey.FAIRY_RIDER <= verdict.key <= ResolvedRiderKey.FEMMY:
        return verdict.is_babylon_free and not verdict.is_babylonian_quarantined
    return verdict.key == ResolvedRiderKey.UNKNOWN and not verdict.is_selectable

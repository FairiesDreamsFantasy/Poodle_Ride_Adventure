# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
import math


class BarkCharacterId(IntEnum):
    UNKNOWN = 0
    ABIGAY = 1
    ANNINNE_AMELIA = 2
    DYMOND = 3
    ABIGAIL = 4
    CLASSIC_WHITE_A = 5
    CLASSIC_WHITE_AA = 6
    OLGA_OLIVIA = 7
    CHLOE = 8


class BarkSynthesisPath(IntEnum):
    REJECTED_ZERO_FALLBACK = 0
    BOW_STANDARD = 1
    CLASSIC_A = 2
    CLASSIC_AA = 3
    BABYLONIAN_ISOLATED = 4


@dataclass(frozen=True)
class BarkRouteSpec:
    path: BarkSynthesisPath
    carrier_hz: float
    peak_gain: float
    echo_tap1_ms: float
    echo_tap2_ms: float
    allow_bow_toggle: bool


def resolve_bark_route(character_id: BarkCharacterId, user_prefers_classic: bool = False) -> BarkRouteSpec:
    if character_id == BarkCharacterId.ABIGAY:
        return BarkRouteSpec(
            BarkSynthesisPath.CLASSIC_A if user_prefers_classic else BarkSynthesisPath.BOW_STANDARD,
            685.0,
            0.5125,
            150.0,
            300.0,
            True,
        )
    if character_id == BarkCharacterId.ANNINNE_AMELIA:
        return BarkRouteSpec(
            BarkSynthesisPath.CLASSIC_A if user_prefers_classic else BarkSynthesisPath.BOW_STANDARD,
            650.0,
            0.5000,
            120.0,
            250.0,
            True,
        )
    if character_id == BarkCharacterId.DYMOND:
        return BarkRouteSpec(
            BarkSynthesisPath.CLASSIC_AA if user_prefers_classic else BarkSynthesisPath.BOW_STANDARD,
            590.0,
            0.5000,
            150.0,
            300.0,
            True,
        )
    if character_id == BarkCharacterId.ABIGAIL:
        return BarkRouteSpec(
            BarkSynthesisPath.CLASSIC_AA if user_prefers_classic else BarkSynthesisPath.BOW_STANDARD,
            715.0,
            0.5000,
            150.0,
            300.0,
            True,
        )
    if character_id == BarkCharacterId.CLASSIC_WHITE_A:
        return BarkRouteSpec(BarkSynthesisPath.CLASSIC_A, 640.0, 0.5000, 150.0, 300.0, False)
    if character_id == BarkCharacterId.CLASSIC_WHITE_AA:
        return BarkRouteSpec(BarkSynthesisPath.CLASSIC_AA, 610.0, 0.5000, 150.0, 300.0, False)
    if character_id in (BarkCharacterId.OLGA_OLIVIA, BarkCharacterId.CHLOE):
        return BarkRouteSpec(BarkSynthesisPath.BABYLONIAN_ISOLATED, 0.0, 0.0, 0.0, 0.0, False)
    return BarkRouteSpec(BarkSynthesisPath.REJECTED_ZERO_FALLBACK, 0.0, 0.0, 0.0, 0.0, False)


def evaluate_formant_hz(spec: BarkRouteSpec, normalized_t: float) -> float:
    if spec.carrier_hz <= 0.0:
        return 0.0
    u = max(0.0, min(1.0, normalized_t))
    glide = 1.0 + 0.14 * math.sin(math.pi * u) if spec.path == BarkSynthesisPath.BOW_STANDARD else 1.0 - 0.08 * u
    return spec.carrier_hz * glide

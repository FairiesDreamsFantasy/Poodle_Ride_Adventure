# SPDX-License-Identifier: GPL-3.0-or-later
from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum


class PoodleToken(IntEnum):
    UNRESOLVED = 0
    ABIGAY_ROSE_KONE = 1
    ANNINNE_AMELIA = 2
    DYMOND_DAISY = 3
    ABIGAIL_MARIGOLD = 4
    CLASSIC_WHITE_A = 5
    CLASSIC_WHITE_AA = 6
    GENERIC_SMALL = 7
    GENERIC_YELLOW = 8


class BarkRule(IntEnum):
    NONE = 0
    BOW_TOGGLEABLE = 1
    CLASSIC_A_LOCKED = 2
    CLASSIC_AA_LOCKED = 3
    GENERIC_SYNTH = 4


@dataclass(frozen=True)
class IdentityProfile:
    token: PoodleToken
    bark_rule: BarkRule
    coat_rgb: int
    accent_rgb: int
    skin_rgb: int
    gallop_period_ms: float
    petting_gain: float
    shoulder_height_cm: float
    allow_bow_synthesis: bool


_SLUG_TABLE: dict[str, PoodleToken] = {
    "abigay_rose_kone": PoodleToken.ABIGAY_ROSE_KONE,
    "abigay": PoodleToken.ABIGAY_ROSE_KONE,
    "anninne_amelia_rose_julisus": PoodleToken.ANNINNE_AMELIA,
    "anninne_amelia": PoodleToken.ANNINNE_AMELIA,
    "dymond_daisy_qin_reynolds": PoodleToken.DYMOND_DAISY,
    "dymond": PoodleToken.DYMOND_DAISY,
    "abigail_marigold_kenyatta": PoodleToken.ABIGAIL_MARIGOLD,
    "abigail": PoodleToken.ABIGAIL_MARIGOLD,
    "classic_white_a": PoodleToken.CLASSIC_WHITE_A,
    "classic_white_poodle": PoodleToken.CLASSIC_WHITE_A,
    "classic_white_aa": PoodleToken.CLASSIC_WHITE_AA,
    "generic_small": PoodleToken.GENERIC_SMALL,
    "small_poodle": PoodleToken.GENERIC_SMALL,
    "generic_yellow": PoodleToken.GENERIC_YELLOW,
    "yellow_poodle": PoodleToken.GENERIC_YELLOW,
}


def disambiguate_slug(slug: str) -> PoodleToken:
    norm = slug.strip().lower().replace("-", "_").replace(" ", "_")
    return _SLUG_TABLE.get(norm, PoodleToken.UNRESOLVED)


def resolve_profile(token: PoodleToken) -> IdentityProfile:
    profiles = {
        PoodleToken.ABIGAY_ROSE_KONE: IdentityProfile(token, BarkRule.BOW_TOGGLEABLE, 0xF8F4F0, 0xE8B4B8, 0xEEC4A8, 400.0, 1.040, 43.5, True),
        PoodleToken.ANNINNE_AMELIA: IdentityProfile(token, BarkRule.BOW_TOGGLEABLE, 0xEDE0D4, 0xB83A14, 0xD2A072, 400.0, 1.040, 42.0, True),
        PoodleToken.DYMOND_DAISY: IdentityProfile(token, BarkRule.BOW_TOGGLEABLE, 0xF7EDE2, 0xF2D479, 0xFED6AA, 400.0, 1.040, 41.5, True),
        PoodleToken.ABIGAIL_MARIGOLD: IdentityProfile(token, BarkRule.BOW_TOGGLEABLE, 0xF3E2BA, 0xE2A83C, 0xFFD5B8, 300.0, 1.050, 40.5, True),
        PoodleToken.CLASSIC_WHITE_A: IdentityProfile(token, BarkRule.CLASSIC_A_LOCKED, 0xFAFAFA, 0xE0E0E0, 0xF2C8B0, 400.0, 1.000, 42.0, False),
        PoodleToken.CLASSIC_WHITE_AA: IdentityProfile(token, BarkRule.CLASSIC_AA_LOCKED, 0xF8F8FA, 0xD8DCE4, 0xF2C8B0, 300.0, 1.000, 41.0, False),
        PoodleToken.GENERIC_SMALL: IdentityProfile(token, BarkRule.GENERIC_SYNTH, 0xE8E4DF, 0xC8C0B8, 0xE8BEA6, 380.0, 1.000, 31.0, False),
        PoodleToken.GENERIC_YELLOW: IdentityProfile(token, BarkRule.GENERIC_SYNTH, 0xF4DA78, 0xDFB848, 0xE8BEA6, 410.0, 1.000, 39.0, False),
    }
    return profiles.get(token, IdentityProfile(PoodleToken.UNRESOLVED, BarkRule.NONE, 0, 0, 0, 0.0, 0.0, 0.0, False))

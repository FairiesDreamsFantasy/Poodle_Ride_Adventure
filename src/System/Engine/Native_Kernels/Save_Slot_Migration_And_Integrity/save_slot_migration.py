# SPDX-License-Identifier: GPL-3.0-or-later
"""Save Slot Migration, Castagnoli CRC-32C Integrity & Ping-Pong Journal."""

from dataclasses import dataclass, replace
from enum import IntEnum
import math
import struct
from typing import Optional

SAVE_MAGIC: int = 0x53415250
SCHEMA_V1: int = 1
SCHEMA_V3: int = 3
LEVEL0_UNLOCK_BIT: int = 1


class BarkRoute(IntEnum):
    BOW_CRAFTED = 0
    CLASSIC_A = 1
    CLASSIC_AA = 2
    BABYLONIAN_ISOLATED = 3


class StorybookTheme(IntEnum):
    WHITE = 0
    CREAM = 1
    NIGHT = 2


@dataclass(frozen=True)
class SaveEnvelopeV1:
    magic: int
    version: int
    revision: int
    rider_id: int
    poodle_id: int
    area_id: int
    coins: int
    pos_x: float
    pos_y: float
    facing_deg: float
    prefer_classic_bark: bool
    crc32c: int = 0


@dataclass(frozen=True)
class SaveEnvelopeV3:
    magic: int
    version: int
    revision: int
    rider_id: int
    poodle_id: int
    pre_storybook_poodle_id: int
    area_id: int
    coins: int
    pos_x: float
    pos_y: float
    facing_deg: float
    bark_route: BarkRoute
    prefer_classic_bark: bool
    storybook_theme: StorybookTheme
    auto_night_wellness: bool
    touch_deck_expanded: bool
    has_saved_return_poodle: bool
    unlocked_areas_mask: int
    crc32c: int = 0


@dataclass(frozen=True)
class PingPongChoice:
    active_slot: int
    next_write_slot: int
    chosen_revision: int
    slot_a_valid: bool
    slot_b_valid: bool


def crc32c(data: bytes) -> int:
    crc = 0xFFFFFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            if crc & 1:
                crc = (crc >> 1) ^ 0x82F63B78
            else:
                crc >>= 1
    return (~crc) & 0xFFFFFFFF


def is_valid_poodle_id(poodle_id: int) -> bool:
    return 0 <= poodle_id <= 6


def resolve_bark_route(poodle_id: int, prefer_classic: bool) -> BarkRoute:
    if 0 <= poodle_id <= 3:
        return BarkRoute.CLASSIC_A if prefer_classic else BarkRoute.BOW_CRAFTED
    if poodle_id == 4:
        return BarkRoute.CLASSIC_A
    if poodle_id == 5:
        return BarkRoute.CLASSIC_AA
    if poodle_id == 6:
        return BarkRoute.BABYLONIAN_ISOLATED
    return BarkRoute.CLASSIC_A


def normalize_degrees(deg: float) -> float:
    if not math.isfinite(deg):
        return 0.0
    return deg % 360.0


def compute_v3_crc(env: SaveEnvelopeV3) -> int:
    packed = struct.pack(
        "<7Ii3d6BQ",
        env.magic,
        env.version,
        env.revision,
        env.rider_id,
        env.poodle_id,
        env.pre_storybook_poodle_id,
        env.area_id,
        env.coins,
        env.pos_x,
        env.pos_y,
        env.facing_deg,
        int(env.bark_route),
        int(env.prefer_classic_bark),
        int(env.storybook_theme),
        int(env.auto_night_wellness),
        int(env.touch_deck_expanded),
        int(env.has_saved_return_poodle),
        env.unlocked_areas_mask & 0xFFFFFFFFFFFFFFFF,
    )
    return crc32c(packed)


def migrate_v1_to_v3(src: SaveEnvelopeV1) -> Optional[SaveEnvelopeV3]:
    if src.magic != SAVE_MAGIC or src.version != SCHEMA_V1 or not is_valid_poodle_id(src.poodle_id):
        return None
    area_bit = (1 << src.area_id) if 0 <= src.area_id < 64 else 0
    draft = SaveEnvelopeV3(
        magic=SAVE_MAGIC,
        version=SCHEMA_V3,
        revision=src.revision,
        rider_id=src.rider_id,
        poodle_id=src.poodle_id,
        pre_storybook_poodle_id=src.poodle_id,
        area_id=src.area_id,
        coins=max(0, src.coins),
        pos_x=src.pos_x if math.isfinite(src.pos_x) else 0.0,
        pos_y=src.pos_y if math.isfinite(src.pos_y) else 0.0,
        facing_deg=normalize_degrees(src.facing_deg),
        bark_route=resolve_bark_route(src.poodle_id, src.prefer_classic_bark),
        prefer_classic_bark=src.prefer_classic_bark,
        storybook_theme=StorybookTheme.CREAM,
        auto_night_wellness=True,
        touch_deck_expanded=False,
        has_saved_return_poodle=False,
        unlocked_areas_mask=LEVEL0_UNLOCK_BIT | area_bit,
    )
    return replace(draft, crc32c=compute_v3_crc(draft))


def select_ping_pong_slot(slot_a: SaveEnvelopeV3, slot_b: SaveEnvelopeV3) -> PingPongChoice:
    a_ok = (
        slot_a.magic == SAVE_MAGIC
        and slot_a.version == SCHEMA_V3
        and is_valid_poodle_id(slot_a.poodle_id)
        and compute_v3_crc(slot_a) == slot_a.crc32c
    )
    b_ok = (
        slot_b.magic == SAVE_MAGIC
        and slot_b.version == SCHEMA_V3
        and is_valid_poodle_id(slot_b.poodle_id)
        and compute_v3_crc(slot_b) == slot_b.crc32c
    )
    if a_ok and b_ok:
        if slot_b.revision > slot_a.revision:
            return PingPongChoice(1, 0, slot_b.revision, True, True)
        return PingPongChoice(0, 1, slot_a.revision, True, True)
    if a_ok:
        return PingPongChoice(0, 1, slot_a.revision, True, False)
    if b_ok:
        return PingPongChoice(1, 0, slot_b.revision, False, True)
    return PingPongChoice(-1, 0, 0, False, False)

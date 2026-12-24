# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Binary State Codec, CRC32C, FNV-1a & Rollback Ring Kernel (Python 3)."""

from dataclasses import dataclass
import struct
from typing import Optional

STATE_MAGIC = 0x32415250
SCHEMA_VERSION = 2


@dataclass(frozen=True)
class StateSnapshot:
    tick: int
    area_id: int
    poodle_id: int
    rider_id: int
    gait_mode: int
    x_ft: float
    y_ft: float
    z_ft: float
    flags: int
    checksum_crc32c: int = 0


def crc32c(data: bytes) -> int:
    crc = 0xFFFFFFFF
    for b in data:
        crc ^= b
        for _ in range(8):
            crc = (crc >> 1) ^ (0x82F63B78 if (crc & 1) else 0)
    return (~crc) & 0xFFFFFFFF


def fnv1a_64(data: bytes) -> int:
    h = 14695981039346656037
    for b in data:
        h ^= b
        h = (h * 1099511628211) & 0xFFFFFFFFFFFFFFFF
    return h


def zigzag_encode(v: int) -> int:
    return ((v << 1) ^ (v >> 63)) & 0xFFFFFFFFFFFFFFFF


def zigzag_decode(u: int) -> int:
    return (u >> 1) ^ -(u & 1)


def encode_snapshot(s: StateSnapshot) -> bytes:
    body = struct.pack("<IIQiiii3dI", STATE_MAGIC, SCHEMA_VERSION, s.tick,
                       s.area_id, s.poodle_id, s.rider_id, s.gait_mode, s.x_ft, s.y_ft, s.z_ft, s.flags)
    return body + struct.pack("<I", crc32c(body))


def decode_snapshot(buf: bytes) -> Optional[StateSnapshot]:
    if len(buf) < 64:
        return None
    magic, ver, tick, area, poodle, rider, gait, x, y, z, flags, stored = struct.unpack("<IIQiiii3dII", buf[:64])
    if magic != STATE_MAGIC or ver != SCHEMA_VERSION or stored != crc32c(buf[:60]):
        return None
    return StateSnapshot(tick, area, poodle, rider, gait, x, y, z, flags, stored)

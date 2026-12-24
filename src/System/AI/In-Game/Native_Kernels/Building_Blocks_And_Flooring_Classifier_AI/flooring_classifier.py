# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (Python 3)."""

from __future__ import annotations

from dataclasses import dataclass
from enum import IntEnum
from typing import List, Sequence, Tuple

TEAROOM_DOOR_MIN_FT: float = 30.0
TEAROOM_DOOR_MAX_FT: float = 40.0
TEAROOM_PATH_Y: float = 200.0
TEAROOM_PATH_HALF_W: float = 14.0


class FloorMaterial(IntEnum):
    UNKNOWN = 0
    HARDWOOD_OAK = 1
    MARBLE_POLISHED = 2
    CERAMIC_TILE = 3
    PLUSH_CARPET = 4
    WOVEN_RUG = 5
    ELEVATOR_STEEL = 6
    GLASS_SKY_RAMP = 7
    LINOLEUM = 8
    SHORT_GRASS = 9
    PACKED_DIRT = 10
    GRAVEL = 11
    SAND = 12
    COBBLESTONE = 13
    WOOD_PORCH = 14
    BRIDGE_PLANK = 15
    SNOW = 16
    ICE = 17


class BiomeKind(IntEnum):
    MANOR_INDOOR = 0
    BOTANICAL = 1
    COASTAL = 2
    HIGHLAND_STONE = 3
    ALPINE_WINTER = 4
    FOREST_TRAIL = 5


@dataclass(frozen=True)
class FloorZone:
    zone_id: int
    min_x: float
    min_y: float
    max_x: float
    max_y: float
    layer_priority: int
    material: FloorMaterial
    is_outdoor: bool = False


@dataclass(frozen=True)
class TeaRoomTable:
    center_x: float
    center_y: float
    half_width: float
    half_depth: float


@dataclass(frozen=True)
class DishwasherRoomSpec:
    unit_count: int
    insulated_pipes_connected: int
    red_valve_present: bool
    valve_is_on: bool


class FlooringClassifier:
    def __init__(self) -> None:
        self.zones: List[FloorZone] = []

    def add_zone(self, zone: FloorZone) -> bool:
        if zone.max_x < zone.min_x or zone.max_y < zone.min_y:
            return False
        self.zones.append(zone)
        return True

    def classify(self, x: float, y: float) -> Tuple[FloorMaterial, bool]:
        best = None
        for z in self.zones:
            if z.min_x <= x <= z.max_x and z.min_y <= y <= z.max_y:
                if best is None or z.layer_priority >= best.layer_priority:
                    best = z
        if best is None:
            return FloorMaterial.UNKNOWN, False
        return best.material, best.is_outdoor

    @staticmethod
    def audit_tearoom_door(door_width_ft: float) -> bool:
        return TEAROOM_DOOR_MIN_FT <= door_width_ft <= TEAROOM_DOOR_MAX_FT

    @staticmethod
    def audit_tearoom_tables(tables: Sequence[TeaRoomTable]) -> bool:
        pmin = TEAROOM_PATH_Y - TEAROOM_PATH_HALF_W
        pmax = TEAROOM_PATH_Y + TEAROOM_PATH_HALF_W
        for t in tables:
            tmin = t.center_y - abs(t.half_depth)
            tmax = t.center_y + abs(t.half_depth)
            if tmax > pmin and tmin < pmax:
                return False
        return True

    @staticmethod
    def audit_dishwasher_room(spec: DishwasherRoomSpec) -> bool:
        return (
            spec.unit_count > 0
            and spec.insulated_pipes_connected >= spec.unit_count
            and spec.red_valve_present
            and spec.valve_is_on
        )

    @staticmethod
    def infer_biome_material(
        biome: BiomeKind,
        elevation_ft: float,
        moisture_01: float,
        on_bridge: bool = False,
    ) -> FloorMaterial:
        if on_bridge:
            return FloorMaterial.BRIDGE_PLANK
        if biome == BiomeKind.MANOR_INDOOR:
            return FloorMaterial.MARBLE_POLISHED if elevation_ft >= 12.0 else FloorMaterial.HARDWOOD_OAK
        if biome == BiomeKind.BOTANICAL:
            return FloorMaterial.PACKED_DIRT if moisture_01 > 0.65 else FloorMaterial.SHORT_GRASS
        if biome == BiomeKind.COASTAL:
            return FloorMaterial.SAND if elevation_ft < 6.0 else FloorMaterial.COBBLESTONE
        if biome == BiomeKind.HIGHLAND_STONE:
            return FloorMaterial.COBBLESTONE if elevation_ft > 30.0 else FloorMaterial.GRAVEL
        if biome == BiomeKind.ALPINE_WINTER:
            return FloorMaterial.ICE if moisture_01 > 0.72 else FloorMaterial.SNOW
        if biome == BiomeKind.FOREST_TRAIL:
            return FloorMaterial.PACKED_DIRT if moisture_01 > 0.55 else FloorMaterial.GRAVEL
        return FloorMaterial.UNKNOWN

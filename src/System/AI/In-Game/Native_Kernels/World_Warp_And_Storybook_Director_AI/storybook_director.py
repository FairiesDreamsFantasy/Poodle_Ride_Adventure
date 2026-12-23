# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — World Warp & Storybook Director AI (Python 3)."""

from __future__ import annotations

from collections import deque
from dataclasses import dataclass
from enum import IntEnum
from typing import List, Optional

SKY_RAMP_WIDTH_FT: float = 19.5
NIGHT_START_HOUR: int = 16
NIGHT_END_HOUR: int = 3


class WorldZone(IntEnum):
    RASTA_MANOR_L0 = 0
    WANDAS_WARP_HOUSE = 1
    STORYBOOK_DECISION_ZONE = 2
    STORYBOOK_COURSE = 3
    PORTER_MANOR = 4
    SKY_RAMP_FOYER = 5
    DYNAMIC_ARENA = 6


class PoodleId(IntEnum):
    ABIGAY = 0
    ANNINNE_AMELIA = 1
    DYMOND = 2
    ABIGAIL = 3
    CLASSIC_A = 4
    CLASSIC_AA = 5


class StorybookTheme(IntEnum):
    WHITE = 0
    CREAM = 1
    NIGHT = 2


class StorybookDirector:
    def __init__(self, initial_poodle: PoodleId = PoodleId.ABIGAY) -> None:
        self.current_zone: WorldZone = WorldZone.RASTA_MANOR_L0
        self.active_poodle: PoodleId = initial_poodle
        self.saved_pre_course_poodle: Optional[PoodleId] = None
        self.transition_count: int = 0
        self._level_zero_verified: bool = True

    def verify_level_zero_start(self) -> bool:
        if self.transition_count == 0:
            return self.current_zone == WorldZone.RASTA_MANOR_L0
        return self._level_zero_verified

    @staticmethod
    def validate_sky_ramp_width(width_ft: float) -> bool:
        return abs(width_ft - SKY_RAMP_WIDTH_FT) <= 1e-6

    def transition_to(self, target_zone: WorldZone) -> None:
        prev = self.current_zone
        if target_zone == WorldZone.STORYBOOK_DECISION_ZONE:
            self.current_zone = target_zone
        elif target_zone == WorldZone.STORYBOOK_COURSE:
            if self.saved_pre_course_poodle is None:
                self.saved_pre_course_poodle = self.active_poodle
            self.active_poodle = PoodleId.DYMOND
            self.current_zone = target_zone
        elif target_zone == WorldZone.WANDAS_WARP_HOUSE and prev in (
            WorldZone.STORYBOOK_COURSE,
            WorldZone.STORYBOOK_DECISION_ZONE,
        ):
            if self.saved_pre_course_poodle is not None:
                self.active_poodle = self.saved_pre_course_poodle
                self.saved_pre_course_poodle = None
            self.current_zone = target_zone
        else:
            self.current_zone = target_zone
        self.transition_count += 1

    @staticmethod
    def is_night_wellness_hour(hour_24: int) -> bool:
        h = hour_24 % 24
        return h >= NIGHT_START_HOUR or h <= NIGHT_END_HOUR

    @classmethod
    def resolve_theme(
        cls,
        preferred: StorybookTheme,
        hour_24: int,
        respect_wellness_auto: bool = True,
    ) -> StorybookTheme:
        if respect_wellness_auto and cls.is_night_wellness_hour(hour_24):
            return StorybookTheme.NIGHT
        return preferred


@dataclass(frozen=True)
class WarpEdge:
    from_node: int
    to_node: int
    unlocked: bool = True


class WarpReachabilityGraph:
    def __init__(self, node_count: int) -> None:
        self.node_count = max(0, node_count)
        self.edges: List[WarpEdge] = []

    def add_edge(self, from_node: int, to_node: int, unlocked: bool = True) -> bool:
        if not (0 <= from_node < self.node_count and 0 <= to_node < self.node_count):
            return False
        self.edges.append(WarpEdge(from_node, to_node, unlocked))
        return True

    def shortest_hops(self, src: int, dst: int) -> int:
        if not (0 <= src < self.node_count and 0 <= dst < self.node_count):
            return -1
        if src == dst:
            return 0
        dist = [-1] * self.node_count
        dist[src] = 0
        q: deque[int] = deque([src])
        while q:
            u = q.popleft()
            for e in self.edges:
                if e.unlocked and e.from_node == u and dist[e.to_node] < 0:
                    dist[e.to_node] = dist[u] + 1
                    if e.to_node == dst:
                        return dist[e.to_node]
                    q.append(e.to_node)
        return -1

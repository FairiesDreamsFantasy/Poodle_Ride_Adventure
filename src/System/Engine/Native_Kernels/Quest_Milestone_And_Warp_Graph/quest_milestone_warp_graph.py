# SPDX-License-Identifier: GPL-3.0-or-later
"""Canonical World Warp Graph BFS, Story Book Transition State Machine & Milestone DAG."""

from collections import deque
from dataclasses import dataclass, replace
from enum import IntEnum
from typing import List, Sequence

AREA_COUNT: int = 12
DYMOND_POODLE_ID: int = 2


class AreaId(IntEnum):
    RASTA_MANOR_FOYER = 0
    DISHWASHER_ROOM = 1
    TEA_ROOM = 2
    LOBBY_ELEVATOR = 3
    SKY_RAMP = 4
    PORTER_MANOR_FOYER = 5
    RUGGED_PLAY_FIELD = 6
    SIMULATED_GARDEN = 7
    WANDAS_WARP_HOUSE = 8
    STORYBOOK_DECISION_ZONE = 9
    STORYBOOK_COURSE = 10
    UPPER_TAPESTRY_GALLERY = 11


@dataclass(frozen=True)
class StorybookRideState:
    current_area: AreaId
    active_poodle_id: int
    saved_return_poodle_id: int
    auto_switched_to_dymond: bool = False


@dataclass(frozen=True)
class MilestoneRule:
    bit: int
    required_mask: int
    reward_coins: int


@dataclass(frozen=True)
class MilestoneSummary:
    completed_count: int
    unlockable_count: int
    unlockable_mask: int
    completion_ratio: float


ADJACENCY: dict[AreaId, tuple[AreaId, ...]] = {
    AreaId.RASTA_MANOR_FOYER: (
        AreaId.DISHWASHER_ROOM,
        AreaId.TEA_ROOM,
        AreaId.LOBBY_ELEVATOR,
        AreaId.SKY_RAMP,
        AreaId.PORTER_MANOR_FOYER,
    ),
    AreaId.DISHWASHER_ROOM: (AreaId.RASTA_MANOR_FOYER,),
    AreaId.TEA_ROOM: (AreaId.RASTA_MANOR_FOYER, AreaId.SIMULATED_GARDEN),
    AreaId.LOBBY_ELEVATOR: (AreaId.RASTA_MANOR_FOYER, AreaId.UPPER_TAPESTRY_GALLERY),
    AreaId.SKY_RAMP: (AreaId.RASTA_MANOR_FOYER, AreaId.WANDAS_WARP_HOUSE),
    AreaId.PORTER_MANOR_FOYER: (
        AreaId.RASTA_MANOR_FOYER,
        AreaId.RUGGED_PLAY_FIELD,
        AreaId.SIMULATED_GARDEN,
    ),
    AreaId.RUGGED_PLAY_FIELD: (AreaId.PORTER_MANOR_FOYER, AreaId.SIMULATED_GARDEN),
    AreaId.SIMULATED_GARDEN: (
        AreaId.PORTER_MANOR_FOYER,
        AreaId.RUGGED_PLAY_FIELD,
        AreaId.TEA_ROOM,
    ),
    AreaId.WANDAS_WARP_HOUSE: (AreaId.SKY_RAMP, AreaId.STORYBOOK_DECISION_ZONE),
    AreaId.STORYBOOK_DECISION_ZONE: (AreaId.WANDAS_WARP_HOUSE, AreaId.STORYBOOK_COURSE),
    AreaId.STORYBOOK_COURSE: (AreaId.STORYBOOK_DECISION_ZONE, AreaId.WANDAS_WARP_HOUSE),
    AreaId.UPPER_TAPESTRY_GALLERY: (AreaId.LOBBY_ELEVATOR,),
}


def official_start_area() -> AreaId:
    return AreaId.RASTA_MANOR_FOYER


def shortest_path(start: AreaId, goal: AreaId, unlocked_mask: int) -> List[AreaId]:
    mask = unlocked_mask | 1
    if ((mask >> int(start)) & 1) == 0 or ((mask >> int(goal)) & 1) == 0:
        return []
    if start == goal:
        return [start]

    parent: dict[AreaId, AreaId] = {}
    visited = {start}
    queue: deque[AreaId] = deque([start])

    found = False
    while queue:
        u = queue.popleft()
        if u == goal:
            found = True
            break
        for v in ADJACENCY[u]:
            if v not in visited and ((mask >> int(v)) & 1) != 0:
                visited.add(v)
                parent[v] = u
                queue.append(v)

    if not found:
        return []

    path: List[AreaId] = []
    cur: AreaId | None = goal
    while cur is not None:
        path.append(cur)
        cur = parent.get(cur)
    path.reverse()
    return path


def apply_transition(state: StorybookRideState, target: AreaId) -> StorybookRideState:
    prev = state.current_area
    if target == AreaId.STORYBOOK_DECISION_ZONE:
        return replace(state, current_area=target)
    if prev == AreaId.STORYBOOK_DECISION_ZONE and target == AreaId.STORYBOOK_COURSE:
        saved = state.saved_return_poodle_id if state.auto_switched_to_dymond else state.active_poodle_id
        return StorybookRideState(
            current_area=target,
            active_poodle_id=DYMOND_POODLE_ID,
            saved_return_poodle_id=saved,
            auto_switched_to_dymond=True,
        )
    if (
        prev in (AreaId.STORYBOOK_COURSE, AreaId.STORYBOOK_DECISION_ZONE)
        and target == AreaId.WANDAS_WARP_HOUSE
    ):
        if state.auto_switched_to_dymond:
            return StorybookRideState(
                current_area=target,
                active_poodle_id=state.saved_return_poodle_id,
                saved_return_poodle_id=state.saved_return_poodle_id,
                auto_switched_to_dymond=False,
            )
    return replace(state, current_area=target)


def evaluate_milestones(completed_mask: int, rules: Sequence[MilestoneRule]) -> MilestoneSummary:
    if not rules:
        return MilestoneSummary(0, 0, 0, 0.0)
    completed = 0
    unlockable = 0
    unlock_mask = 0
    for rule in rules:
        if not (0 <= rule.bit < 64):
            continue
        bit_mask = 1 << rule.bit
        if (completed_mask & bit_mask) != 0:
            completed += 1
        elif (completed_mask & rule.required_mask) == rule.required_mask:
            unlockable += 1
            unlock_mask |= bit_mask
    return MilestoneSummary(
        completed_count=completed,
        unlockable_count=unlockable,
        unlockable_mask=unlock_mask,
        completion_ratio=completed / float(len(rules)),
    )

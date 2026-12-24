# SPDX-License-Identifier: GPL-3.0-or-later
"""Generational-index ECS world, hierarchical transforms, and deterministic FIFO event bus."""

from __future__ import annotations

import math
from collections import deque
from dataclasses import dataclass
from typing import Deque, List, Optional, Tuple

COMP_TRANSFORM = 1 << 0
COMP_VELOCITY = 1 << 1
COMP_POODLE = 1 << 2
COMP_RIDER = 1 << 3
COMP_COLLIDER = 1 << 4
COMP_HEAD_STABLE = 1 << 8


@dataclass
class TransformComp:
    local_x: float = 0.0
    local_y: float = 0.0
    local_z: float = 0.0
    local_yaw: float = 0.0
    world_x: float = 0.0
    world_y: float = 0.0
    world_z: float = 0.0
    world_yaw: float = 0.0
    parent: Optional[Tuple[int, int]] = None
    dirty: bool = True


@dataclass(frozen=True)
class EngineEvent:
    sequence_id: int
    event_type: int
    priority: int
    source: Optional[Tuple[int, int]]
    target: Optional[Tuple[int, int]]
    timestamp_sec: float
    payload_a: float
    payload_b: float


class DeterministicEcsWorld:
    def __init__(self, capacity: int = 256) -> None:
        self.capacity = capacity
        self.generations = [1] * capacity
        self.alive = [False] * capacity
        self.masks = [0] * capacity
        self.transforms = [TransformComp() for _ in range(capacity)]
        self.free_list = list(range(capacity - 1, -1, -1))

    def is_alive(self, handle: Optional[Tuple[int, int]]) -> bool:
        if handle is None:
            return False
        idx, gen = handle
        return 0 <= idx < self.capacity and self.alive[idx] and self.generations[idx] == gen

    def spawn(self, initial_mask: int = COMP_TRANSFORM) -> Optional[Tuple[int, int]]:
        if not self.free_list:
            return None
        idx = self.free_list.pop()
        self.alive[idx] = True
        self.masks[idx] = initial_mask
        self.transforms[idx] = TransformComp()
        return (idx, self.generations[idx])

    def destroy(self, handle: Tuple[int, int]) -> bool:
        if not self.is_alive(handle):
            return False
        idx, _ = handle
        self.alive[idx] = False
        self.masks[idx] = 0
        self.generations[idx] = (self.generations[idx] + 1) & 0xFFFF or 1
        self.free_list.append(idx)
        for i in range(self.capacity):
            if self.alive[i] and self.transforms[i].parent == handle:
                self.transforms[i].parent = None
                self.transforms[i].dirty = True
        return True

    def set_parent(self, child: Tuple[int, int], parent: Optional[Tuple[int, int]]) -> bool:
        if not self.is_alive(child) or child == parent:
            return False
        if parent is not None and not self.is_alive(parent):
            return False
        cur = parent
        for _ in range(self.capacity):
            if cur is None:
                break
            if cur == child:
                return False
            cur = self.transforms[cur[0]].parent if self.is_alive(cur) else None
        self.transforms[child[0]].parent = parent
        self.transforms[child[0]].dirty = True
        return True

    def propagate_transforms(self) -> None:
        resolved = [False] * self.capacity

        def _resolve(i: int, depth: int) -> None:
            if resolved[i] or depth > 16:
                return
            t = self.transforms[i]
            if t.parent is not None and self.is_alive(t.parent):
                pidx = t.parent[0]
                _resolve(pidx, depth + 1)
                p = self.transforms[pidx]
                c, s = math.cos(p.world_yaw), math.sin(p.world_yaw)
                t.world_x = p.world_x + t.local_x * c - t.local_y * s
                t.world_y = p.world_y + t.local_x * s + t.local_y * c
                t.world_z = p.world_z + t.local_z
                t.world_yaw = p.world_yaw + t.local_yaw
            else:
                t.world_x, t.world_y, t.world_z, t.world_yaw = t.local_x, t.local_y, t.local_z, t.local_yaw
            t.dirty = False
            resolved[i] = True

        for i in range(self.capacity):
            if self.alive[i] and (self.masks[i] & COMP_TRANSFORM):
                _resolve(i, 0)

    def query(self, required: int, excluded: int = 0) -> List[Tuple[int, int]]:
        return [
            (i, self.generations[i])
            for i in range(self.capacity)
            if self.alive[i] and (self.masks[i] & required) == required and (self.masks[i] & excluded) == 0
        ]


class EventBus:
    def __init__(self, max_events: int = 256) -> None:
        self.max_events = max_events
        self._queue: Deque[EngineEvent] = deque()
        self._seq = 1
        self.dropped_count = 0

    def push(
        self,
        event_type: int,
        priority: int,
        source: Optional[Tuple[int, int]],
        target: Optional[Tuple[int, int]],
        timestamp_sec: float,
        payload_a: float = 0.0,
        payload_b: float = 0.0,
    ) -> bool:
        if len(self._queue) >= self.max_events:
            self.dropped_count += 1
            return False
        self._queue.append(
            EngineEvent(self._seq, event_type, priority, source, target, timestamp_sec, payload_a, payload_b)
        )
        self._seq += 1
        return True

    def pop(self) -> Optional[EngineEvent]:
        return self._queue.popleft() if self._queue else None

    def flush_type(self, event_type: int) -> None:
        self._queue = deque(e for e in self._queue if e.event_type != event_type)

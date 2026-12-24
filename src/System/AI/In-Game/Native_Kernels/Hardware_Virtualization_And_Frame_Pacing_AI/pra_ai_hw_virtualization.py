# SPDX-License-Identifier: GPL-3.0-or-later
"""Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (Python 3)."""

from __future__ import annotations

import math
from dataclasses import dataclass
from enum import IntEnum

DEFAULT_FRAME_BUDGET_MS = 16.6666667
JETSAM_SOFT_RATIO = 0.72
JETSAM_HARD_RATIO = 0.88


class MemoryTier(IntEnum):
    NOMINAL = 0
    ELEVATED = 1
    HIGH = 2
    CRITICAL = 3


class TaskClass(IntEnum):
    CRITICAL_RENDER = 0
    AUDIO_DSP = 1
    GAMEPLAY_AI = 2
    PREFETCH_CHUNK = 3
    TELEMETRY_GC = 4


@dataclass(frozen=True)
class VirtualizationSnapshot:
    bios_virt_enabled: bool
    logical_cpus: int
    ram_used_mb: float
    ram_budget_mb: float
    ram_utilization: float
    mem_tier: MemoryTier
    remaining_frame_ms: float
    defer_non_essential: bool
    trigger_lru_trim: bool


@dataclass(frozen=True)
class SliceAdmission:
    admitted: bool
    allocated_slice_ms: float
    remaining_after_ms: float


class FramePacingVirtualizer:
    """Welford online frame-pacing analyzer & 1-CPU/Browser-RAM virtualization scheduler."""

    def __init__(self, target_frame_ms: float = DEFAULT_FRAME_BUDGET_MS) -> None:
        self._sample_count = 0
        self._mean_ms = 0.0
        self._m2 = 0.0
        self._min_ms = 1e9
        self._max_ms = 0.0
        self._stutter_spikes = 0
        self._target_frame_ms = target_frame_ms if target_frame_ms > 1.0 else DEFAULT_FRAME_BUDGET_MS

    @property
    def sample_count(self) -> int:
        return self._sample_count

    @property
    def mean_ms(self) -> float:
        return self._mean_ms

    @property
    def stutter_spikes(self) -> int:
        return self._stutter_spikes

    def record_frame(self, frame_ms: float) -> None:
        if frame_ms <= 0.0:
            return
        self._sample_count += 1
        delta = frame_ms - self._mean_ms
        self._mean_ms += delta / self._sample_count
        delta2 = frame_ms - self._mean_ms
        self._m2 += delta * delta2
        self._min_ms = min(self._min_ms, frame_ms)
        self._max_ms = max(self._max_ms, frame_ms)
        if frame_ms > 1.5 * self._target_frame_ms:
            self._stutter_spikes += 1

    def variance_ms2(self) -> float:
        return 0.0 if self._sample_count < 2 else self._m2 / (self._sample_count - 1)

    def stddev_ms(self) -> float:
        v = self.variance_ms2()
        return math.sqrt(v) if v > 0.0 else 0.0

    def stability_score(self) -> float:
        if self._sample_count == 0:
            return 1.0
        jitter_penalty = self.stddev_ms() / self._target_frame_ms
        spike_ratio = self._stutter_spikes / self._sample_count
        return max(0.0, min(1.0, 1.0 - 0.65 * jitter_penalty - 1.50 * spike_ratio))

    @staticmethod
    def classify_ram_tier(used_mb: float, budget_mb: float) -> MemoryTier:
        if budget_mb <= 1.0:
            return MemoryTier.CRITICAL
        ratio = max(0.0, used_mb) / budget_mb
        if ratio >= JETSAM_HARD_RATIO:
            return MemoryTier.CRITICAL
        if ratio >= JETSAM_SOFT_RATIO:
            return MemoryTier.HIGH
        if ratio >= 0.55:
            return MemoryTier.ELEVATED
        return MemoryTier.NOMINAL

    @staticmethod
    def evaluate_virtualization(
        bios_virt_enabled: bool,
        logical_cpus: int,
        ram_used_mb: float,
        ram_budget_mb: float,
        elapsed_frame_ms: float,
        target_frame_ms: float = DEFAULT_FRAME_BUDGET_MS,
    ) -> VirtualizationSnapshot:
        safe_budget = ram_budget_mb if ram_budget_mb > 1.0 else 256.0
        safe_used = max(0.0, ram_used_mb)
        safe_target = target_frame_ms if target_frame_ms > 1.0 else DEFAULT_FRAME_BUDGET_MS
        safe_elapsed = max(0.0, elapsed_frame_ms)
        tier = FramePacingVirtualizer.classify_ram_tier(safe_used, safe_budget)
        remaining = max(0.0, safe_target - safe_elapsed)
        return VirtualizationSnapshot(
            bios_virt_enabled=bios_virt_enabled,
            logical_cpus=max(1, logical_cpus),
            ram_used_mb=safe_used,
            ram_budget_mb=safe_budget,
            ram_utilization=safe_used / safe_budget,
            mem_tier=tier,
            remaining_frame_ms=remaining,
            defer_non_essential=(tier >= MemoryTier.HIGH or remaining < 2.5),
            trigger_lru_trim=(tier >= MemoryTier.HIGH),
        )

    @staticmethod
    def admit_task_slice(
        snap: VirtualizationSnapshot,
        task_class: TaskClass,
        estimated_cost_ms: float,
    ) -> SliceAdmission:
        if estimated_cost_ms < 0.0:
            return SliceAdmission(False, 0.0, snap.remaining_frame_ms)
        if task_class in (TaskClass.CRITICAL_RENDER, TaskClass.AUDIO_DSP):
            return SliceAdmission(True, estimated_cost_ms, max(0.0, snap.remaining_frame_ms - estimated_cost_ms))
        if snap.mem_tier == MemoryTier.CRITICAL and task_class >= TaskClass.PREFETCH_CHUNK:
            return SliceAdmission(False, 0.0, snap.remaining_frame_ms)
        if task_class == TaskClass.GAMEPLAY_AI:
            if estimated_cost_ms <= snap.remaining_frame_ms or snap.remaining_frame_ms >= 1.0:
                sl = min(estimated_cost_ms, snap.remaining_frame_ms)
                return SliceAdmission(True, sl, snap.remaining_frame_ms - sl)
            return SliceAdmission(False, 0.0, snap.remaining_frame_ms)
        margin = 2.5 if snap.logical_cpus <= 1 else 1.5
        if not snap.defer_non_essential and (estimated_cost_ms + margin) <= snap.remaining_frame_ms:
            return SliceAdmission(True, estimated_cost_ms, snap.remaining_frame_ms - estimated_cost_ms)
        return SliceAdmission(False, 0.0, snap.remaining_frame_ms)

    @staticmethod
    def recommended_gc_cooldown_ms(tier: MemoryTier, stddev_ms: float) -> float:
        sd = max(0.0, stddev_ms)
        base_map = {
            MemoryTier.NOMINAL: 8000.0,
            MemoryTier.ELEVATED: 4000.0,
            MemoryTier.HIGH: 1500.0,
            MemoryTier.CRITICAL: 350.0,
        }
        base = base_map.get(tier, 4000.0)
        if tier != MemoryTier.CRITICAL and sd > 3.0:
            base *= 1.0 + 0.15 * min(sd - 3.0, 10.0)
        return base

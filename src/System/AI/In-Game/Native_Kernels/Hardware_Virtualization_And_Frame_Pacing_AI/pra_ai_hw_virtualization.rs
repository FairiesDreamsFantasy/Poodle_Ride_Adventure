// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (Rust)

pub const DEFAULT_FRAME_BUDGET_MS: f64 = 16.6666667;
pub const JETSAM_SOFT_RATIO: f64 = 0.72;
pub const JETSAM_HARD_RATIO: f64 = 0.88;

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
#[repr(u8)]
pub enum MemoryTier {
    Nominal = 0,
    Elevated = 1,
    High = 2,
    Critical = 3,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
#[repr(u8)]
pub enum TaskClass {
    CriticalRender = 0,
    AudioDsp = 1,
    GameplayAi = 2,
    PrefetchChunk = 3,
    TelemetryGc = 4,
}

#[derive(Debug, Clone, Copy)]
pub struct VirtualizationSnapshot {
    pub bios_virt_enabled: bool,
    pub logical_cpus: u32,
    pub ram_used_mb: f64,
    pub ram_budget_mb: f64,
    pub ram_utilization: f64,
    pub mem_tier: MemoryTier,
    pub remaining_frame_ms: f64,
    pub defer_non_essential: bool,
    pub trigger_lru_trim: bool,
}

#[derive(Debug, Clone, Copy)]
pub struct SliceAdmission {
    pub admitted: bool,
    pub allocated_slice_ms: f64,
    pub remaining_after_ms: f64,
}

pub struct FramePacingVirtualizer {
    sample_count: u64,
    mean_ms: f64,
    m2: f64,
    min_ms: f64,
    max_ms: f64,
    stutter_spikes: u32,
    target_frame_ms: f64,
}

impl FramePacingVirtualizer {
    pub fn new(target_frame_ms: f64) -> Self {
        Self {
            sample_count: 0,
            mean_ms: 0.0,
            m2: 0.0,
            min_ms: 1e9,
            max_ms: 0.0,
            stutter_spikes: 0,
            target_frame_ms: if target_frame_ms > 1.0 { target_frame_ms } else { DEFAULT_FRAME_BUDGET_MS },
        }
    }

    pub fn record_frame(&mut self, frame_ms: f64) {
        if frame_ms <= 0.0 {
            return;
        }
        self.sample_count += 1;
        let delta = frame_ms - self.mean_ms;
        self.mean_ms += delta / (self.sample_count as f64);
        let delta2 = frame_ms - self.mean_ms;
        self.m2 += delta * delta2;
        self.min_ms = self.min_ms.min(frame_ms);
        self.max_ms = self.max_ms.max(frame_ms);
        if frame_ms > 1.5 * self.target_frame_ms {
            self.stutter_spikes += 1;
        }
    }

    pub fn variance_ms2(&self) -> f64 {
        if self.sample_count < 2 { 0.0 } else { self.m2 / ((self.sample_count - 1) as f64) }
    }

    pub fn stddev_ms(&self) -> f64 {
        self.variance_ms2().max(0.0).sqrt()
    }

    pub fn stability_score(&self) -> f64 {
        if self.sample_count == 0 {
            return 1.0;
        }
        let jitter_penalty = self.stddev_ms() / self.target_frame_ms;
        let spike_ratio = (self.stutter_spikes as f64) / (self.sample_count as f64);
        (1.0 - 0.65 * jitter_penalty - 1.50 * spike_ratio).clamp(0.0, 1.0)
    }

    pub fn classify_ram_tier(used_mb: f64, budget_mb: f64) -> MemoryTier {
        if budget_mb <= 1.0 {
            return MemoryTier::Critical;
        }
        let ratio = used_mb.max(0.0) / budget_mb;
        if ratio >= JETSAM_HARD_RATIO {
            MemoryTier::Critical
        } else if ratio >= JETSAM_SOFT_RATIO {
            MemoryTier::High
        } else if ratio >= 0.55 {
            MemoryTier::Elevated
        } else {
            MemoryTier::Nominal
        }
    }

    pub fn evaluate_virtualization(
        bios_virt_enabled: bool,
        logical_cpus: u32,
        ram_used_mb: f64,
        ram_budget_mb: f64,
        elapsed_frame_ms: f64,
        target_frame_ms: f64,
    ) -> VirtualizationSnapshot {
        let safe_budget = if ram_budget_mb > 1.0 { ram_budget_mb } else { 256.0 };
        let safe_used = ram_used_mb.max(0.0);
        let safe_target = if target_frame_ms > 1.0 { target_frame_ms } else { DEFAULT_FRAME_BUDGET_MS };
        let safe_elapsed = elapsed_frame_ms.max(0.0);
        let tier = Self::classify_ram_tier(safe_used, safe_budget);
        let remaining = (safe_target - safe_elapsed).max(0.0);
        VirtualizationSnapshot {
            bios_virt_enabled,
            logical_cpus: logical_cpus.max(1),
            ram_used_mb: safe_used,
            ram_budget_mb: safe_budget,
            ram_utilization: safe_used / safe_budget,
            mem_tier: tier,
            remaining_frame_ms: remaining,
            defer_non_essential: tier >= MemoryTier::High || remaining < 2.5,
            trigger_lru_trim: tier >= MemoryTier::High,
        }
    }

    pub fn admit_task_slice(
        snap: &VirtualizationSnapshot,
        task_class: TaskClass,
        estimated_cost_ms: f64,
    ) -> SliceAdmission {
        if estimated_cost_ms < 0.0 {
            return SliceAdmission { admitted: false, allocated_slice_ms: 0.0, remaining_after_ms: snap.remaining_frame_ms };
        }
        if matches!(task_class, TaskClass::CriticalRender | TaskClass::AudioDsp) {
            return SliceAdmission {
                admitted: true,
                allocated_slice_ms: estimated_cost_ms,
                remaining_after_ms: (snap.remaining_frame_ms - estimated_cost_ms).max(0.0),
            };
        }
        if snap.mem_tier == MemoryTier::Critical && task_class >= TaskClass::PrefetchChunk {
            return SliceAdmission { admitted: false, allocated_slice_ms: 0.0, remaining_after_ms: snap.remaining_frame_ms };
        }
        if task_class == TaskClass::GameplayAi {
            if estimated_cost_ms <= snap.remaining_frame_ms || snap.remaining_frame_ms >= 1.0 {
                let slice = estimated_cost_ms.min(snap.remaining_frame_ms);
                return SliceAdmission { admitted: true, allocated_slice_ms: slice, remaining_after_ms: snap.remaining_frame_ms - slice };
            }
            return SliceAdmission { admitted: false, allocated_slice_ms: 0.0, remaining_after_ms: snap.remaining_frame_ms };
        }
        let margin = if snap.logical_cpus <= 1 { 2.5 } else { 1.5 };
        if !snap.defer_non_essential && (estimated_cost_ms + margin) <= snap.remaining_frame_ms {
            return SliceAdmission {
                admitted: true,
                allocated_slice_ms: estimated_cost_ms,
                remaining_after_ms: snap.remaining_frame_ms - estimated_cost_ms,
            };
        }
        SliceAdmission { admitted: false, allocated_slice_ms: 0.0, remaining_after_ms: snap.remaining_frame_ms }
    }

    pub fn recommended_gc_cooldown_ms(tier: MemoryTier, stddev_ms: f64) -> f64 {
        let sd = stddev_ms.max(0.0);
        let mut base = match tier {
            MemoryTier::Nominal => 8000.0,
            MemoryTier::Elevated => 4000.0,
            MemoryTier::High => 1500.0,
            MemoryTier::Critical => 350.0,
        };
        if tier != MemoryTier::Critical && sd > 3.0 {
            base *= 1.0 + 0.15 * (sd - 3.0).min(10.0);
        }
        base
    }
}

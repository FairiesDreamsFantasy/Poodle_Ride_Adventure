// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (Go)

package hardwarevirtualization

import "math"

const (
	DefaultFrameBudgetMs = 16.6666667
	JetsamSoftRatio      = 0.72
	JetsamHardRatio      = 0.88
)

type MemoryTier uint8

const (
	MemNominal MemoryTier = iota
	MemElevated
	MemHigh
	MemCritical
)

type TaskClass uint8

const (
	TaskCriticalRender TaskClass = iota
	TaskAudioDsp
	TaskGameplayAi
	TaskPrefetchChunk
	TaskTelemetryGc
)

type VirtualizationSnapshot struct {
	BiosVirtEnabled   bool
	LogicalCpus       uint32
	RamUsedMb         float64
	RamBudgetMb       float64
	RamUtilization    float64
	MemTier           MemoryTier
	RemainingFrameMs  float64
	DeferNonEssential bool
	TriggerLruTrim    bool
}

type SliceAdmission struct {
	Admitted         bool
	AllocatedSliceMs float64
	RemainingAfterMs float64
}

type FramePacingVirtualizer struct {
	sampleCount   uint64
	meanMs        float64
	m2            float64
	minMs         float64
	maxMs         float64
	stutterSpikes uint32
	targetFrameMs float64
}

func NewFramePacingVirtualizer(targetFrameMs float64) *FramePacingVirtualizer {
	if targetFrameMs <= 1.0 {
		targetFrameMs = DefaultFrameBudgetMs
	}
	return &FramePacingVirtualizer{minMs: 1e9, targetFrameMs: targetFrameMs}
}

func (f *FramePacingVirtualizer) RecordFrame(frameMs float64) {
	if frameMs <= 0.0 {
		return
	}
	f.sampleCount++
	delta := frameMs - f.meanMs
	f.meanMs += delta / float64(f.sampleCount)
	delta2 := frameMs - f.meanMs
	f.m2 += delta * delta2
	if frameMs < f.minMs {
		f.minMs = frameMs
	}
	if frameMs > f.maxMs {
		f.maxMs = frameMs
	}
	if frameMs > 1.5*f.targetFrameMs {
		f.stutterSpikes++
	}
}

func (f *FramePacingVirtualizer) VarianceMs2() float64 {
	if f.sampleCount < 2 {
		return 0.0
	}
	return f.m2 / float64(f.sampleCount-1)
}

func (f *FramePacingVirtualizer) StddevMs() float64 {
	v := f.VarianceMs2()
	if v <= 0.0 {
		return 0.0
	}
	return math.Sqrt(v)
}

func (f *FramePacingVirtualizer) StabilityScore() float64 {
	if f.sampleCount == 0 {
		return 1.0
	}
	jitterPenalty := f.StddevMs() / f.targetFrameMs
	spikeRatio := float64(f.stutterSpikes) / float64(f.sampleCount)
	score := 1.0 - 0.65*jitterPenalty - 1.50*spikeRatio
	return math.Max(0.0, math.Min(1.0, score))
}

func ClassifyRamTier(usedMb, budgetMb float64) MemoryTier {
	if budgetMb <= 1.0 {
		return MemCritical
	}
	ratio := math.Max(0.0, usedMb) / budgetMb
	if ratio >= JetsamHardRatio {
		return MemCritical
	}
	if ratio >= JetsamSoftRatio {
		return MemHigh
	}
	if ratio >= 0.55 {
		return MemElevated
	}
	return MemNominal
}

func EvaluateVirtualization(biosVirtEnabled bool, logicalCpus uint32, ramUsedMb, ramBudgetMb, elapsedFrameMs, targetFrameMs float64) VirtualizationSnapshot {
	safeBudget := ramBudgetMb
	if safeBudget <= 1.0 {
		safeBudget = 256.0
	}
	safeUsed := math.Max(0.0, ramUsedMb)
	safeTarget := targetFrameMs
	if safeTarget <= 1.0 {
		safeTarget = DefaultFrameBudgetMs
	}
	safeElapsed := math.Max(0.0, elapsedFrameMs)
	tier := ClassifyRamTier(safeUsed, safeBudget)
	remaining := math.Max(0.0, safeTarget-safeElapsed)
	if logicalCpus == 0 {
		logicalCpus = 1
	}
	return VirtualizationSnapshot{
		BiosVirtEnabled:   biosVirtEnabled,
		LogicalCpus:       logicalCpus,
		RamUsedMb:         safeUsed,
		RamBudgetMb:       safeBudget,
		RamUtilization:    safeUsed / safeBudget,
		MemTier:           tier,
		RemainingFrameMs:  remaining,
		DeferNonEssential: tier >= MemHigh || remaining < 2.5,
		TriggerLruTrim:    tier >= MemHigh,
	}
}

func AdmitTaskSlice(snap VirtualizationSnapshot, taskClass TaskClass, estimatedCostMs float64) SliceAdmission {
	if estimatedCostMs < 0.0 {
		return SliceAdmission{false, 0.0, snap.RemainingFrameMs}
	}
	if taskClass == TaskCriticalRender || taskClass == TaskAudioDsp {
		return SliceAdmission{true, estimatedCostMs, math.Max(0.0, snap.RemainingFrameMs-estimatedCostMs)}
	}
	if snap.MemTier == MemCritical && taskClass >= TaskPrefetchChunk {
		return SliceAdmission{false, 0.0, snap.RemainingFrameMs}
	}
	if taskClass == TaskGameplayAi {
		if estimatedCostMs <= snap.RemainingFrameMs || snap.RemainingFrameMs >= 1.0 {
			slice := math.Min(estimatedCostMs, snap.RemainingFrameMs)
			return SliceAdmission{true, slice, snap.RemainingFrameMs - slice}
		}
		return SliceAdmission{false, 0.0, snap.RemainingFrameMs}
	}
	margin := 1.5
	if snap.LogicalCpus <= 1 {
		margin = 2.5
	}
	if !snap.DeferNonEssential && (estimatedCostMs+margin) <= snap.RemainingFrameMs {
		return SliceAdmission{true, estimatedCostMs, snap.RemainingFrameMs - estimatedCostMs}
	}
	return SliceAdmission{false, 0.0, snap.RemainingFrameMs}
}

func RecommendedGcCooldownMs(tier MemoryTier, stddevMs float64) float64 {
	sd := math.Max(0.0, stddevMs)
	base := 4000.0
	switch tier {
	case MemNominal:
		base = 8000.0
	case MemElevated:
		base = 4000.0
	case MemHigh:
		base = 1500.0
	case MemCritical:
		return 350.0
	}
	if sd > 3.0 {
		base *= 1.0 + 0.15*math.Min(sd-3.0, 10.0)
	}
	return base
}

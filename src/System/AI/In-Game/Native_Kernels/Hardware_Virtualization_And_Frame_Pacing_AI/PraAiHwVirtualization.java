// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (Java)

package com.poodlerideadventure.systemai.hardwarevirtualization;

public final class PraAiHwVirtualization {

    public static final double DEFAULT_FRAME_BUDGET_MS = 16.6666667;
    public static final double JETSAM_SOFT_RATIO = 0.72;
    public static final double JETSAM_HARD_RATIO = 0.88;

    public enum MemoryTier { NOMINAL, ELEVATED, HIGH, CRITICAL }
    public enum TaskClass { CRITICAL_RENDER, AUDIO_DSP, GAMEPLAY_AI, PREFETCH_CHUNK, TELEMETRY_GC }

    public record VirtualizationSnapshot(
        boolean biosVirtEnabled,
        int logicalCpus,
        double ramUsedMb,
        double ramBudgetMb,
        double ramUtilization,
        MemoryTier memTier,
        double remainingFrameMs,
        boolean deferNonEssential,
        boolean triggerLruTrim
    ) {}

    public record SliceAdmission(
        boolean admitted,
        double allocatedSliceMs,
        double remainingAfterMs
    ) {}

    private long sampleCount = 0L;
    private double meanMs = 0.0;
    private double m2 = 0.0;
    private double minMs = 1e9;
    private double maxMs = 0.0;
    private int stutterSpikes = 0;
    private final double targetFrameMs;

    public PraAiHwVirtualization(double targetFrameMs) {
        this.targetFrameMs = targetFrameMs > 1.0 ? targetFrameMs : DEFAULT_FRAME_BUDGET_MS;
    }

    public void recordFrame(double frameMs) {
        if (frameMs <= 0.0) return;
        sampleCount++;
        double delta = frameMs - meanMs;
        meanMs += delta / sampleCount;
        double delta2 = frameMs - meanMs;
        m2 += delta * delta2;
        if (frameMs < minMs) minMs = frameMs;
        if (frameMs > maxMs) maxMs = frameMs;
        if (frameMs > 1.5 * targetFrameMs) stutterSpikes++;
    }

    public long sampleCount() { return sampleCount; }
    public double meanMs() { return meanMs; }
    public int stutterSpikes() { return stutterSpikes; }
    public double varianceMs2() { return sampleCount < 2L ? 0.0 : m2 / (sampleCount - 1L); }
    public double stddevMs() { double v = varianceMs2(); return v > 0.0 ? Math.sqrt(v) : 0.0; }

    public double stabilityScore() {
        if (sampleCount == 0L) return 1.0;
        double jitterPenalty = stddevMs() / targetFrameMs;
        double spikeRatio = (double) stutterSpikes / sampleCount;
        return Math.max(0.0, Math.min(1.0, 1.0 - 0.65 * jitterPenalty - 1.50 * spikeRatio));
    }

    public static MemoryTier classifyRamTier(double usedMb, double budgetMb) {
        if (budgetMb <= 1.0) return MemoryTier.CRITICAL;
        double ratio = Math.max(0.0, usedMb) / budgetMb;
        if (ratio >= JETSAM_HARD_RATIO) return MemoryTier.CRITICAL;
        if (ratio >= JETSAM_SOFT_RATIO) return MemoryTier.HIGH;
        if (ratio >= 0.55) return MemoryTier.ELEVATED;
        return MemoryTier.NOMINAL;
    }

    public static VirtualizationSnapshot evaluateVirtualization(
        boolean biosVirtEnabled, int logicalCpus, double ramUsedMb, double ramBudgetMb,
        double elapsedFrameMs, double targetFrameMs
    ) {
        double safeBudget = ramBudgetMb > 1.0 ? ramBudgetMb : 256.0;
        double safeUsed = Math.max(0.0, ramUsedMb);
        double safeTarget = targetFrameMs > 1.0 ? targetFrameMs : DEFAULT_FRAME_BUDGET_MS;
        double safeElapsed = Math.max(0.0, elapsedFrameMs);
        MemoryTier tier = classifyRamTier(safeUsed, safeBudget);
        double remaining = Math.max(0.0, safeTarget - safeElapsed);
        boolean highOrCrit = (tier == MemoryTier.HIGH || tier == MemoryTier.CRITICAL);
        return new VirtualizationSnapshot(
            biosVirtEnabled, Math.max(1, logicalCpus),
            safeUsed, safeBudget, safeUsed / safeBudget, tier, remaining,
            highOrCrit || remaining < 2.5, highOrCrit
        );
    }

    public static SliceAdmission admitTaskSlice(VirtualizationSnapshot snap, TaskClass taskClass, double estimatedCostMs) {
        if (estimatedCostMs < 0.0) return new SliceAdmission(false, 0.0, snap.remainingFrameMs());
        if (taskClass == TaskClass.CRITICAL_RENDER || taskClass == TaskClass.AUDIO_DSP) {
            return new SliceAdmission(true, estimatedCostMs, Math.max(0.0, snap.remainingFrameMs() - estimatedCostMs));
        }
        if (snap.memTier() == MemoryTier.CRITICAL &&
            (taskClass == TaskClass.PREFETCH_CHUNK || taskClass == TaskClass.TELEMETRY_GC)) {
            return new SliceAdmission(false, 0.0, snap.remainingFrameMs());
        }
        if (taskClass == TaskClass.GAMEPLAY_AI) {
            if (estimatedCostMs <= snap.remainingFrameMs() || snap.remainingFrameMs() >= 1.0) {
                double slice = Math.min(estimatedCostMs, snap.remainingFrameMs());
                return new SliceAdmission(true, slice, snap.remainingFrameMs() - slice);
            }
            return new SliceAdmission(false, 0.0, snap.remainingFrameMs());
        }
        double margin = snap.logicalCpus() <= 1 ? 2.5 : 1.5;
        if (!snap.deferNonEssential() && (estimatedCostMs + margin) <= snap.remainingFrameMs()) {
            return new SliceAdmission(true, estimatedCostMs, snap.remainingFrameMs() - estimatedCostMs);
        }
        return new SliceAdmission(false, 0.0, snap.remainingFrameMs());
    }

    public static double recommendedGcCooldownMs(MemoryTier tier, double stddevMs) {
        double sd = Math.max(0.0, stddevMs);
        double base = switch (tier) {
            case NOMINAL -> 8000.0;
            case ELEVATED -> 4000.0;
            case HIGH -> 1500.0;
            case CRITICAL -> 350.0;
        };
        if (tier != MemoryTier.CRITICAL && sd > 3.0) {
            base *= 1.0 + 0.15 * Math.min(sd - 3.0, 10.0);
        }
        return base;
    }
}

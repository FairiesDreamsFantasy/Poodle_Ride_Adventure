// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Hardware Virtualization & Frame Pacing AI (C# 12)

using System;

namespace PoodleRideAdventure.SystemAI.HardwareVirtualization
{
    public enum MemoryTier { Nominal = 0, Elevated = 1, High = 2, Critical = 3 }
    public enum TaskClass { CriticalRender = 0, AudioDsp = 1, GameplayAi = 2, PrefetchChunk = 3, TelemetryGc = 4 }

    public readonly record struct VirtualizationSnapshot(
        bool BiosVirtEnabled,
        uint LogicalCpus,
        double RamUsedMb,
        double RamBudgetMb,
        double RamUtilization,
        MemoryTier MemTier,
        double RemainingFrameMs,
        bool DeferNonEssential,
        bool TriggerLruTrim);

    public readonly record struct SliceAdmission(
        bool Admitted,
        double AllocatedSliceMs,
        double RemainingAfterMs);

    public sealed class FramePacingVirtualizer
    {
        public const double DefaultFrameBudgetMs = 16.6666667;
        public const double JetsamSoftRatio = 0.72;
        public const double JetsamHardRatio = 0.88;

        private ulong _sampleCount;
        private double _meanMs;
        private double _m2;
        private double _minMs = 1e9;
        private double _maxMs;
        private uint _stutterSpikes;
        private readonly double _targetFrameMs;

        public FramePacingVirtualizer(double targetFrameMs = DefaultFrameBudgetMs)
        {
            _targetFrameMs = targetFrameMs > 1.0 ? targetFrameMs : DefaultFrameBudgetMs;
        }

        public ulong SampleCount => _sampleCount;
        public double MeanMs => _meanMs;
        public uint StutterSpikes => _stutterSpikes;

        public void RecordFrame(double frameMs)
        {
            if (frameMs <= 0.0) return;
            _sampleCount++;
            double delta = frameMs - _meanMs;
            _meanMs += delta / _sampleCount;
            double delta2 = frameMs - _meanMs;
            _m2 += delta * delta2;
            if (frameMs < _minMs) _minMs = frameMs;
            if (frameMs > _maxMs) _maxMs = frameMs;
            if (frameMs > 1.5 * _targetFrameMs) _stutterSpikes++;
        }

        public double VarianceMs2 => _sampleCount < 2 ? 0.0 : _m2 / (_sampleCount - 1);
        public double StddevMs => VarianceMs2 > 0.0 ? Math.Sqrt(VarianceMs2) : 0.0;

        public double StabilityScore()
        {
            if (_sampleCount == 0) return 1.0;
            double jitterPenalty = StddevMs / _targetFrameMs;
            double spikeRatio = (double)_stutterSpikes / _sampleCount;
            return Math.Clamp(1.0 - 0.65 * jitterPenalty - 1.50 * spikeRatio, 0.0, 1.0);
        }

        public static MemoryTier ClassifyRamTier(double usedMb, double budgetMb)
        {
            if (budgetMb <= 1.0) return MemoryTier.Critical;
            double ratio = Math.Max(0.0, usedMb) / budgetMb;
            if (ratio >= JetsamHardRatio) return MemoryTier.Critical;
            if (ratio >= JetsamSoftRatio) return MemoryTier.High;
            if (ratio >= 0.55) return MemoryTier.Elevated;
            return MemoryTier.Nominal;
        }

        public static VirtualizationSnapshot EvaluateVirtualization(
            bool biosVirtEnabled, uint logicalCpus, double ramUsedMb, double ramBudgetMb,
            double elapsedFrameMs, double targetFrameMs = DefaultFrameBudgetMs)
        {
            double safeBudget = ramBudgetMb > 1.0 ? ramBudgetMb : 256.0;
            double safeUsed = Math.Max(0.0, ramUsedMb);
            double safeTarget = targetFrameMs > 1.0 ? targetFrameMs : DefaultFrameBudgetMs;
            double safeElapsed = Math.Max(0.0, elapsedFrameMs);
            var tier = ClassifyRamTier(safeUsed, safeBudget);
            double remaining = Math.Max(0.0, safeTarget - safeElapsed);
            return new VirtualizationSnapshot(
                biosVirtEnabled, logicalCpus == 0 ? 1u : logicalCpus,
                safeUsed, safeBudget, safeUsed / safeBudget, tier, remaining,
                tier >= MemoryTier.High || remaining < 2.5,
                tier >= MemoryTier.High);
        }

        public static SliceAdmission AdmitTaskSlice(VirtualizationSnapshot snap, TaskClass taskClass, double estimatedCostMs)
        {
            if (estimatedCostMs < 0.0) return new SliceAdmission(false, 0.0, snap.RemainingFrameMs);
            if (taskClass is TaskClass.CriticalRender or TaskClass.AudioDsp)
            {
                return new SliceAdmission(true, estimatedCostMs, Math.Max(0.0, snap.RemainingFrameMs - estimatedCostMs));
            }
            if (snap.MemTier == MemoryTier.Critical && taskClass >= TaskClass.PrefetchChunk)
            {
                return new SliceAdmission(false, 0.0, snap.RemainingFrameMs);
            }
            if (taskClass == TaskClass.GameplayAi)
            {
                if (estimatedCostMs <= snap.RemainingFrameMs || snap.RemainingFrameMs >= 1.0)
                {
                    double slice = Math.Min(estimatedCostMs, snap.RemainingFrameMs);
                    return new SliceAdmission(true, slice, snap.RemainingFrameMs - slice);
                }
                return new SliceAdmission(false, 0.0, snap.RemainingFrameMs);
            }
            double margin = snap.LogicalCpus <= 1u ? 2.5 : 1.5;
            if (!snap.DeferNonEssential && (estimatedCostMs + margin) <= snap.RemainingFrameMs)
            {
                return new SliceAdmission(true, estimatedCostMs, snap.RemainingFrameMs - estimatedCostMs);
            }
            return new SliceAdmission(false, 0.0, snap.RemainingFrameMs);
        }

        public static double RecommendedGcCooldownMs(MemoryTier tier, double stddevMs)
        {
            double sd = Math.Max(0.0, stddevMs);
            double baseMs = tier switch
            {
                MemoryTier.Nominal => 8000.0,
                MemoryTier.Elevated => 4000.0,
                MemoryTier.High => 1500.0,
                MemoryTier.Critical => 350.0,
                _ => 4000.0
            };
            if (tier != MemoryTier.Critical && sd > 3.0)
            {
                baseMs *= 1.0 + 0.15 * Math.Min(sd - 3.0, 10.0);
            }
            return baseMs;
        }
    }
}

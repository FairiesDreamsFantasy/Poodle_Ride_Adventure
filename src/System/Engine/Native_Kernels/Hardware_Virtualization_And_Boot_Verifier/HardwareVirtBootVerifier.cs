// SPDX-License-Identifier: GPL-3.0-or-later
// HardwareVirtBootVerifier.cs — C# 12 Scientific Boot Sequence & Zero-Fallback Auditor

using System;

namespace PoodleRideAdventure.Engine.Boot
{
    public enum MemoryTier : uint { DesktopFull = 0, TabletBalanced = 1, IPadOsConservative = 2, CriticalGuard = 3 }
    public enum BarkRoute : uint { ForbiddenFallback = 0, ModernBow = 1, ClassicA = 2, BabylonianNoise = 9 }
    public enum NoseStandard : uint { WarmDry = 1, ColdWet = 2 }

    public readonly record struct DisambiguationRecord(
        uint CharacterId, BarkRoute DefaultBark, NoseStandard Nose,
        uint GallopPeriodMs, double PettingGain, bool UsesCraftedJump, bool HeadStabilityLocked);

    public readonly record struct VirtualizationBudget(
        MemoryTier Tier, uint MaxAudioVoices, uint MaxTtsStaggerMs,
        double MaxCanvasMegapixels, double CpuFrameBudgetMs, bool AllInvariantsPassed);

    public static class ScientificBootVerifier
    {
        public static DisambiguationRecord? Disambiguate(uint characterId) => characterId switch
        {
            1 => new DisambiguationRecord(1, BarkRoute.ModernBow, NoseStandard.WarmDry, 400, 1.040, true, true),
            2 => new DisambiguationRecord(2, BarkRoute.ModernBow, NoseStandard.WarmDry, 400, 1.040, true, true),
            3 => new DisambiguationRecord(3, BarkRoute.ModernBow, NoseStandard.WarmDry, 400, 1.040, true, true),
            4 => new DisambiguationRecord(4, BarkRoute.ModernBow, NoseStandard.WarmDry, 300, 1.050, true, true),
            5 => new DisambiguationRecord(5, BarkRoute.ClassicA, NoseStandard.WarmDry, 400, 1.040, true, true),
            90 or 91 => new DisambiguationRecord(characterId, BarkRoute.BabylonianNoise, NoseStandard.ColdWet, 0, 0.0, false, false),
            _ => null // Zero-Fallback Policy
        };

        public static VirtualizationBudget ExecuteBoot(
            uint logicalCpus, double deviceRamMb, double usedHeapMb,
            bool isIpadOs, bool hudAboveCanvas, bool level0IsRastaManor)
        {
            double ratio = deviceRamMb > 1.0 ? usedHeapMb / deviceRamMb : 0.85;
            bool auditOk = Disambiguate(1) is not null && Disambiguate(5)?.DefaultBark == BarkRoute.ClassicA && Disambiguate(9999) is null;
            bool allOk = auditOk && hudAboveCanvas && level0IsRastaManor;

            if (ratio > 0.80) return new VirtualizationBudget(MemoryTier.CriticalGuard, 8, 220, 1.0, 12.0, allOk);
            if (isIpadOs || deviceRamMb <= 4096.0) return new VirtualizationBudget(MemoryTier.IPadOsConservative, 12, 180, 1.45, 14.0, allOk);
            if (logicalCpus <= 2 || deviceRamMb <= 6144.0) return new VirtualizationBudget(MemoryTier.TabletBalanced, 20, 120, 2.2, 15.5, allOk);
            return new VirtualizationBudget(MemoryTier.DesktopFull, 32, 60, 4.0, 16.666, allOk);
        }

        public static double EstimateCanvasRamMb(double wPx, double hPx, double dpr, uint buffers = 2)
            => (wPx * dpr * hPx * dpr * 4.0 * buffers) / (1024.0 * 1024.0);
    }
}

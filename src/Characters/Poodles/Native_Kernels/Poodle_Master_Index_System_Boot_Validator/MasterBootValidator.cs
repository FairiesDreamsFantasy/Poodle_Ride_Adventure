// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Boot
{
    public readonly record struct BootProbe(
        uint LogicalCpuCount,
        uint BrowserRamMb,
        uint StartingLevelId,
        uint LocalHour24,
        double HudBottomPx,
        double CanvasTopPx,
        bool BiosVirtualizationEnabled,
        bool DisambiguationZeroFallback
    );

    public readonly record struct BootVerdict(
        bool BootReady,
        bool NightModeWellnessActive,
        bool HudAboveCanvasValid,
        bool StartingLevelValid,
        uint AllocatedArenaPages64k,
        uint ErrorCode
    );

    public static class MasterBootValidatorKernel
    {
        public static bool IsNightWellnessHour(uint hour24)
        {
            uint h = hour24 % 24u;
            return h >= 16u || h <= 3u;
        }

        public static BootVerdict Validate(in BootProbe p)
        {
            bool night = IsNightWellnessHour(p.LocalHour24);
            bool hudOk = p.HudBottomPx <= p.CanvasTopPx + 1e-9;
            bool levelOk = p.StartingLevelId == 0u;
            uint pages = Math.Clamp(p.BrowserRamMb, 256u, 4096u);
            uint err = 0u;
            if (p.LogicalCpuCount < 1u || !p.BiosVirtualizationEnabled) err |= 1u << 0;
            if (!hudOk) err |= 1u << 1;
            if (!levelOk) err |= 1u << 2;
            if (!p.DisambiguationZeroFallback) err |= 1u << 3;
            return new(err == 0u, night, hudOk, levelOk, pages, err);
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (C# 12)

using System;

namespace PoodleRideAdventure.System.AI.Compositor
{
    public enum LightingMode : byte { Day = 0, Evening = 1, Night = 2, DarkRoom = 3 }
    public enum RenderStage : byte { WorldBase = 0, AmbientShading = 1, SelfLitActors = 2 }
    public readonly record struct RgbGain(double R, double G, double B);

    public readonly record struct CompositorPassPlan(
        RenderStage Stage0,
        RenderStage Stage1,
        RenderStage Stage2,
        double WorldAmbientAlpha,
        double CharacterBrightness,
        double CharacterAmbientTint,
        RgbGain WorldTint,
        RgbGain BlueLightFilter,
        uint PixelBlockSize,
        double ScanlineAlpha,
        bool NightWellnessActive);

    public static class SelfLitCompositorPlanner
    {
        public const double SelfLitBrightness = 1.0;

        public static bool IsWellnessHour(uint hour24)
        {
            uint h = hour24 % 24U;
            return h >= 16U || h <= 3U;
        }

        public static RgbGain BlueLightGains(uint hour24, bool wellnessEnabled) =>
            (wellnessEnabled && IsWellnessHour(hour24)) ? new RgbGain(1.0, 0.92, 0.74) : new RgbGain(1.0, 1.0, 1.0);

        public static CompositorPassPlan BuildPlan(LightingMode mode, uint hour24, bool wellnessEnabled, bool retroMode, double dpr = 1.0)
        {
            (double alpha, RgbGain tint) = mode switch
            {
                LightingMode.Evening => (0.24, new RgbGain(1.00, 0.86, 0.74)),
                LightingMode.Night => (0.56, new RgbGain(0.62, 0.68, 0.84)),
                LightingMode.DarkRoom => (0.72, new RgbGain(0.55, 0.56, 0.64)),
                _ => (0.0, new RgbGain(1.0, 1.0, 1.0))
            };

            bool wellness = wellnessEnabled && IsWellnessHour(hour24);
            double safeDpr = dpr >= 1.0 ? dpr : 1.0;
            uint blk = retroMode ? Math.Max(2U, (uint)Math.Round(2.0 * safeDpr)) : 1U;
            double scanAlpha = retroMode ? 0.09 : 0.0;

            return new CompositorPassPlan(
                RenderStage.WorldBase,
                RenderStage.AmbientShading,
                RenderStage.SelfLitActors,
                alpha,
                SelfLitBrightness,
                0.0,
                tint,
                BlueLightGains(hour24, wellnessEnabled),
                blk,
                scanAlpha,
                wellness);
        }

        public static bool VerifySelfLitInvariant(CompositorPassPlan plan) =>
            plan.Stage0 == RenderStage.WorldBase
            && plan.Stage1 == RenderStage.AmbientShading
            && plan.Stage2 == RenderStage.SelfLitActors
            && Math.Abs(plan.CharacterBrightness - SelfLitBrightness) <= 1e-6
            && Math.Abs(plan.CharacterAmbientTint) <= 1e-6;
    }
}

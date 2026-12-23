// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Resolution Scaling & iPadOS VRAM Guard Bridge (C# 12)

using System;

namespace PoodleRideAdventure.System.Visuals.Resolution
{
    public enum ResolutionTier : byte
    {
        Sd480p = 0,
        Hd720p = 1,
        Fhd1080p = 2,
        Qhd1440p = 3,
        Uhd4k = 4,
        Uhd8k = 5
    }

    public enum PortraitMode : byte
    {
        Off = 0,
        RetroUpperLandscape = 1,
        FullVertical = 2
    }

    public readonly struct BackingSurfacePlan
    {
        public uint BackingWidth { get; init; }
        public uint BackingHeight { get; init; }
        public uint CanvasCssX { get; init; }
        public uint CanvasCssY { get; init; }
        public uint CanvasCssWidth { get; init; }
        public uint CanvasCssHeight { get; init; }
        public double EffectiveDpr { get; init; }
        public ulong VramRgba8Bytes { get; init; }
        public bool VramClamped { get; init; }
    }

    public static class ResolutionScalingBridge
    {
        public const uint IpadMaxBackingW = 1200;
        public const uint IpadMaxBackingH = 800;

        public static (uint Width, uint Height) GetTierDimensions(ResolutionTier tier) => tier switch
        {
            ResolutionTier.Sd480p => (854u, 480u),
            ResolutionTier.Hd720p => (1280u, 720u),
            ResolutionTier.Fhd1080p => (1920u, 1080u),
            ResolutionTier.Qhd1440p => (2560u, 1440u),
            ResolutionTier.Uhd4k => (3840u, 2160u),
            ResolutionTier.Uhd8k => (7680u, 4320u),
            _ => (1280u, 720u)
        };

        public static BackingSurfacePlan ComputeBackingSurface(
            uint cssWidth,
            uint cssHeight,
            double devicePixelRatio,
            ResolutionTier tier,
            PortraitMode portraitMode,
            bool isIpadOrIos,
            uint hudReservedHeightPx)
        {
            uint availW = Math.Max(320u, cssWidth);
            uint availH = cssHeight > hudReservedHeightPx + 120u ? cssHeight - hudReservedHeightPx : 240u;

            uint cssX = 0;
            uint cssY = hudReservedHeightPx;
            uint cssW;
            uint cssH;
            var (tierW, tierH) = GetTierDimensions(tier);

            if (portraitMode == PortraitMode.RetroUpperLandscape)
            {
                uint targetH = (uint)Math.Floor(availW * 0.625);
                uint maxH = (uint)Math.Floor(availH * 0.54);
                cssW = availW;
                cssH = Math.Max(160u, Math.Min(targetH, maxH));
            }
            else if (portraitMode == PortraitMode.FullVertical)
            {
                cssW = availW;
                cssH = availH;
            }
            else
            {
                double aspect = (double)tierW / tierH;
                uint fitW = availW;
                uint fitH = (uint)Math.Floor(fitW / aspect);
                if (fitH > availH)
                {
                    fitH = availH;
                    fitW = (uint)Math.Floor(fitH * aspect);
                }
                cssW = Math.Max(64u, fitW);
                cssH = Math.Max(64u, fitH);
                cssX = availW > cssW ? (availW - cssW) / 2u : 0u;
            }

            double effDpr = isIpadOrIos ? 1.0 : Math.Min(Math.Max(0.25, devicePixelRatio), 2.0);
            double bw = cssW * effDpr;
            double bh = cssH * effDpr;

            if (bw > tierW || bh > tierH)
            {
                double s = Math.Min(tierW / bw, tierH / bh);
                bw *= s;
                bh *= s;
            }

            bool clamped = false;
            if (isIpadOrIos && (bw > IpadMaxBackingW || bh > IpadMaxBackingH))
            {
                double s = Math.Min(IpadMaxBackingW / bw, IpadMaxBackingH / bh);
                bw *= s;
                bh *= s;
                clamped = true;
            }

            uint outW = Math.Max(64u, (uint)Math.Round(bw));
            uint outH = Math.Max(64u, (uint)Math.Round(bh));
            return new BackingSurfacePlan
            {
                BackingWidth = outW,
                BackingHeight = outH,
                CanvasCssX = cssX,
                CanvasCssY = cssY,
                CanvasCssWidth = cssW,
                CanvasCssHeight = cssH,
                EffectiveDpr = effDpr,
                VramRgba8Bytes = (ulong)outW * outH * 4ul,
                VramClamped = clamped
            };
        }

        public static double Lanczos3Weight(double x)
        {
            double ax = Math.Abs(x);
            if (ax < 1e-8) return 1.0;
            if (ax >= 3.0) return 0.0;
            double pix = Math.PI * ax;
            double pix3 = pix / 3.0;
            return (Math.Sin(pix) / pix) * (Math.Sin(pix3) / pix3);
        }

        public static double[] Lanczos3Taps(double fracOffset)
        {
            double f = fracOffset - Math.Floor(fracOffset);
            var taps = new double[6];
            double sum = 0.0;
            for (int i = 0; i < 6; i++)
            {
                taps[i] = Lanczos3Weight((i - 2) - f);
                sum += taps[i];
            }
            if (Math.Abs(sum) > 1e-9)
            {
                for (int i = 0; i < 6; i++) taps[i] /= sum;
            }
            return taps;
        }
    }
}

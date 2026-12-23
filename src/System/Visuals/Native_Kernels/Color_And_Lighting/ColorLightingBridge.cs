// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Colorimetry, WCAG 2.1 & Night Mode Bridge (C# 12)

using System;

namespace PoodleRideAdventure.System.Visuals.Color
{
    public enum StorybookTheme : byte
    {
        White = 0,
        Cream = 1,
        Night = 2
    }

    public readonly struct RgbColor
    {
        public double R { get; init; }
        public double G { get; init; }
        public double B { get; init; }

        public RgbColor(double r, double g, double b)
        {
            R = r;
            G = g;
            B = b;
        }
    }

    public readonly struct WcagReport
    {
        public double LumFg { get; init; }
        public double LumBg { get; init; }
        public double ContrastRatio { get; init; }
        public bool PassesAa { get; init; }
        public bool PassesAaa { get; init; }
    }

    public static class ColorLightingBridge
    {
        public const byte NightStartHour = 16;
        public const byte NightEndHour = 3;

        public static double SrgbToLinear(double c)
        {
            double x = Math.Clamp(c, 0.0, 1.0);
            return x <= 0.04045 ? x / 12.92 : Math.Pow((x + 0.055) / 1.055, 2.4);
        }

        public static double LinearToSrgb(double c)
        {
            double x = Math.Clamp(c, 0.0, 1.0);
            return x <= 0.0031308 ? x * 12.92 : 1.055 * Math.Pow(x, 1.0 / 2.4) - 0.055;
        }

        public static double RelativeLuminance(RgbColor srgb) =>
            0.2126 * SrgbToLinear(srgb.R) +
            0.7152 * SrgbToLinear(srgb.G) +
            0.0722 * SrgbToLinear(srgb.B);

        public static WcagReport EvaluateContrast(RgbColor fg, RgbColor bg)
        {
            double lf = RelativeLuminance(fg);
            double lb = RelativeLuminance(bg);
            double hi = Math.Max(lf, lb);
            double lo = Math.Min(lf, lb);
            double ratio = (hi + 0.05) / (lo + 0.05);
            return new WcagReport
            {
                LumFg = lf,
                LumBg = lb,
                ContrastRatio = ratio,
                PassesAa = ratio >= 4.5,
                PassesAaa = ratio >= 7.0
            };
        }

        public static bool IsNightModeHour(byte localHour24)
        {
            byte h = (byte)(localHour24 % 24);
            return h >= NightStartHour || h < NightEndHour;
        }

        public static double NightModeStrength(byte localHour24, byte localMinute)
        {
            byte h = (byte)(localHour24 % 24);
            byte m = Math.Min((byte)59, localMinute);
            if (!IsNightModeHour(h)) return 0.0;
            if (h == NightStartHour && m < 30) return 0.35 + 0.65 * (m / 30.0);
            return 1.0;
        }

        public static RgbColor ApplyCircadianBlueFilter(RgbColor srgb, double strength, StorybookTheme theme)
        {
            double s = Math.Clamp(strength, 0.0, 1.0);
            double rl = SrgbToLinear(srgb.R);
            double gl = SrgbToLinear(srgb.G);
            double bl = SrgbToLinear(srgb.B);
            double lumBefore = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;

            rl *= (1.0 + 0.04 * s);
            gl *= (1.0 - 0.09 * s);
            bl *= (1.0 - 0.38 * s);

            if (theme == StorybookTheme.Cream)
            {
                gl *= 0.97;
                bl *= 0.89;
            }
            else if (theme == StorybookTheme.Night)
            {
                rl *= 0.92;
                gl *= 0.86;
                bl *= 0.74;
            }

            double lumAfter = 0.2126 * rl + 0.7152 * gl + 0.0722 * bl;
            if (lumAfter > 1e-6)
            {
                double gain = Math.Clamp(lumBefore / lumAfter, 0.88, 1.12);
                double restore = 1.0 + (gain - 1.0) * (0.35 * s);
                rl *= restore;
                gl *= restore;
                bl *= restore;
            }

            return new RgbColor(LinearToSrgb(rl), LinearToSrgb(gl), LinearToSrgb(bl));
        }

        public static double NoseSpecular(double ndoth, bool warmAndDry)
        {
            double c = Math.Clamp(ndoth, 0.0, 1.0);
            return warmAndDry ? 0.78 * Math.Pow(c, 96.0) : 0.45 * Math.Pow(c, 40.0);
        }
    }
}

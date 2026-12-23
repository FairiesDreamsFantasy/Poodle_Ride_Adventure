// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.Palette
{
    public readonly record struct RgbColor(double R, double G, double B);
    public readonly record struct OklabColor(double L, double A, double B);

    public static class PoodlePaletteColorimetry
    {
        public static double SrgbToLinear(double c)
        {
            double x = Math.Clamp(c, 0.0, 1.0);
            return x <= 0.04045 ? x / 12.92 : Math.Pow((x + 0.055) / 1.055, 2.4);
        }

        public static double LinearToSrgb(double l)
        {
            double x = Math.Clamp(l, 0.0, 1.0);
            return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.Pow(x, 1.0 / 2.4) - 0.055;
        }

        public static OklabColor ToOklab(RgbColor srgb)
        {
            double r = SrgbToLinear(srgb.R), g = SrgbToLinear(srgb.G), b = SrgbToLinear(srgb.B);
            double l = Math.Cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
            double m = Math.Cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
            double s = Math.Cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
            return new(
                0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
                1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
                0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s);
        }

        public static RgbColor ToSrgb(OklabColor lab)
        {
            double l_ = lab.L + 0.3963377774 * lab.A + 0.2158037573 * lab.B;
            double m_ = lab.L - 0.1055613458 * lab.A - 0.0638541728 * lab.B;
            double s_ = lab.L - 0.0894841775 * lab.A - 1.2914855480 * lab.B;
            double l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
            return new(
                LinearToSrgb(+4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
                LinearToSrgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
                LinearToSrgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s));
        }

        public static bool IsNightWellnessWindow(int hour24)
        {
            int h = ((hour24 % 24) + 24) % 24;
            return h >= 16 || h < 3;
        }
    }
}

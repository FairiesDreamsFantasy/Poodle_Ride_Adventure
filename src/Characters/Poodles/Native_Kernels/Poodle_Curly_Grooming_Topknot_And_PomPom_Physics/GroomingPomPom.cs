// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Grooming
{
    public enum CoatStyle
    {
        ClassicContinental = 0,
        LongWavyAnninne = 1,
        TeddyCurl = 2,
        SlenderMarigold = 3
    }

    public readonly record struct PomPomSpec(
        double RestRadiusCm,
        double CurlFrequencyHz,
        double WaveAmplitudeCm,
        double SpringKNPerM,
        double DampingRatio,
        double RestVolumeCm3
    );

    public readonly record struct SquashDeformation(
        double ScaleX,
        double ScaleY,
        double ScaleZ,
        double VolumeCm3,
        double VolumeErrorRel
    );

    public static class GroomingPomPomKernel
    {
        public static PomPomSpec GetSpec(CoatStyle style, double baseRadiusCm)
        {
            double r = Math.Clamp(baseRadiusCm, 1.5, 28.0);
            double v = (4.0 / 3.0) * Math.PI * r * r * r;
            return style switch
            {
                CoatStyle.LongWavyAnninne => new(r, 2.4, 1.65, 42.0, 0.28, v),
                CoatStyle.TeddyCurl => new(r, 5.6, 0.95, 68.0, 0.36, v),
                CoatStyle.SlenderMarigold => new(r, 4.2, 0.78, 60.0, 0.32, v),
                _ => new(r, 6.0, 1.10, 74.0, 0.38, v)
            };
        }

        public static SquashDeformation ConserveVolume(double restRadiusCm, double verticalSquash)
        {
            double r = Math.Clamp(restRadiusCm, 1.5, 28.0);
            double sy = Math.Clamp(verticalSquash, 0.55, 1.45);
            double lat = 1.0 / Math.Sqrt(sy);
            double vRest = (4.0 / 3.0) * Math.PI * r * r * r;
            double vDef = (4.0 / 3.0) * Math.PI * (r * lat) * (r * sy) * (r * lat);
            return new(lat, sy, lat, vDef, Math.Abs(vDef - vRest) / vRest);
        }
    }
}

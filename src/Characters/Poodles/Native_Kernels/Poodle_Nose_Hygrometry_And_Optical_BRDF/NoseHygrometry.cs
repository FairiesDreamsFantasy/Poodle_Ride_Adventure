// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.NoseHygrometry
{
    public enum NoseStandard { Rejected = 0, StandardA_WarmDry = 1, StandardC_ColdWet = 2 }
    public enum NoseBreedId { Unknown = 0, Abigay = 1, AnninneAmelia = 2, Dymond = 3, Abigail = 4, OlgaOlivia = 5 }

    public readonly record struct NoseBrdfSample(
        NoseStandard Standard,
        double SurfaceTempC,
        double MoistureFilmUm,
        double Roughness,
        double SmithGgxSpecular,
        double MirrorCatchlightGain,
        bool WarmAndDry);

    public static class NoseHygrometrySolver
    {
        public static NoseStandard Classify(NoseBreedId id) => id switch
        {
            NoseBreedId.Abigay or NoseBreedId.AnninneAmelia or NoseBreedId.Dymond or NoseBreedId.Abigail => NoseStandard.StandardA_WarmDry,
            NoseBreedId.OlgaOlivia => NoseStandard.StandardC_ColdWet,
            _ => NoseStandard.Rejected
        };

        public static double SmithGeometry(double ndv, double ndl, double r)
        {
            double v = Math.Clamp(ndv, 1e-4, 1.0);
            double l = Math.Clamp(ndl, 1e-4, 1.0);
            double k = ((r + 1.0) * (r + 1.0)) / 8.0;
            return (v / (v * (1.0 - k) + k)) * (l / (l * (1.0 - k) + k));
        }

        public static NoseBrdfSample Evaluate(NoseBreedId id, double ndl, double ndv, double ndh, double humidity)
        {
            var stdMode = Classify(id);
            if (stdMode == NoseStandard.Rejected) return new(stdMode, 0, 0, 1, 0, 0, false);
            double l = Math.Clamp(ndl, 0, 1), v = Math.Clamp(ndv, 1e-3, 1), h = Math.Clamp(ndh, 0, 1), hum = Math.Clamp(humidity, 0, 1);
            bool dry = stdMode == NoseStandard.StandardA_WarmDry;
            double rough = dry ? 0.140 : 0.032;
            double a2 = rough * rough * rough * rough;
            double denom = (h * h) * (a2 - 1.0) + 1.0;
            double ndf = a2 / (Math.PI * denom * denom + 1e-12);
            double f0 = dry ? 0.048 : Math.Pow((1.333 - 1.0) / 2.333, 2.0);
            double fres = f0 + (1.0 - f0) * Math.Pow(1.0 - h, 5.0);
            double spec = (ndf * SmithGeometry(v, l, rough) * fres) / (4.0 * v * Math.Max(l, 1e-3) + 1e-6);
            double gain = dry ? Math.Clamp(0.35 + 1.25 * spec, 0.35, 1.85) : Math.Clamp(0.15 + 0.90 * spec, 0.15, 1.40);
            return new(stdMode, dry ? 36.8 - 0.15 * hum : 26.4 - 1.8 * (1 - hum), dry ? 0.0 : 14.0 + 18.0 * hum, rough, spec, gain, dry);
        }
    }
}

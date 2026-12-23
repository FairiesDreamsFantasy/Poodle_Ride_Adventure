// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Terramechanics
{
    public enum GroundClass
    {
        StoneRigid = 0, Hardwood, Turf, PackedDirt, SandMulch, Mud, Snow, ShallowWater
    }

    public readonly record struct BekkerSoilParams(
        GroundClass Ground, double KcKpaPerMn, double KPhiKpaPerMn1, double ExponentN, double RetentionAlpha, bool Splashes
    );

    public readonly record struct PawImpression(
        GroundClass Ground, double SinkageMm, double ContactPressureKpa,
        double PadRoundness, uint PadHexRgb, double ScatterVelocityMps, bool Stamped
    );

    public static class PawDisplacementKernel
    {
        public const uint AnninnePadRgb = 0xB83A14u;

        private static readonly BekkerSoilParams[] Soils =
        {
            new(GroundClass.StoneRigid, 1800, 24000, 1.00, 0.00, false),
            new(GroundClass.Hardwood, 1200, 16000, 1.00, 0.02, false),
            new(GroundClass.Turf, 35, 720, 0.85, 0.35, false),
            new(GroundClass.PackedDirt, 28, 540, 0.82, 0.55, false),
            new(GroundClass.SandMulch, 6.4, 180, 1.10, 0.82, false),
            new(GroundClass.Mud, 4.2, 68, 0.68, 0.94, true),
            new(GroundClass.Snow, 5.1, 115, 1.25, 0.90, false),
            new(GroundClass.ShallowWater, 1.2, 24, 0.55, 0.05, true)
        };

        public static PawImpression ComputeImpression(
            GroundClass ground, double normalForceN, double pawWidthM, bool isAnninne, bool pauseOrExitGuard)
        {
            double roundness = isAnninne ? 0.94 : 0.72;
            uint rgb = isAnninne ? AnninnePadRgb : 0x2B2420u;
            if (pauseOrExitGuard || normalForceN <= 0.0)
                return new(ground, 0.0, 0.0, roundness, rgb, 0.0, false);

            BekkerSoilParams soil = Soils[(int)ground];
            double b = Math.Clamp(pawWidthM, 0.025, 0.14);
            double pressureKpa = (normalForceN / (b * b * 1.12)) * 0.001;
            double modEq = Math.Max(1.0, soil.KcKpaPerMn / b + soil.KPhiKpaPerMn1);
            double zMm = Math.Min(34.0, Math.Pow(Math.Max(0.0, pressureKpa / modEq), 1.0 / Math.Max(0.35, soil.ExponentN)) * 1000.0);
            double eff = zMm * (0.25 + 0.75 * soil.RetentionAlpha);
            double scatter = soil.Splashes
                ? Math.Min(3.8, 0.14 * Math.Sqrt(Math.Max(0.0, normalForceN)))
                : soil.RetentionAlpha * Math.Min(2.2, 0.06 * Math.Sqrt(Math.Max(0.0, normalForceN)));
            return new(ground, eff, pressureKpa, roundness, rgb, scatter, eff > 0.15 || soil.Splashes);
        }
    }
}

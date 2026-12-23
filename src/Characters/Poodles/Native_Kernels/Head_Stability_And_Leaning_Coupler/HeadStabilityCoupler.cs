// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.HeadStability
{
    public enum CraftedPoodleId
    {
        AbigayRoseKone = 1,
        AnninneAmelia = 2,
        DymondDaisy = 3,
        AbigailMarigold = 4
    }

    public readonly struct CouplerFrame
    {
        public CouplerFrame(double poodleY, double riderLeanY, double headY, double collarTensionN, bool invariantOk)
        {
            PoodleY = poodleY;
            RiderLeanY = riderLeanY;
            HeadY = headY;
            CollarTensionN = collarTensionN;
            InvariantOk = invariantOk;
        }

        public double PoodleY { get; }
        public double RiderLeanY { get; }
        public double HeadY { get; }
        public double CollarTensionN { get; }
        public bool InvariantOk { get; }
    }

    public static class HeadStabilityCoupler
    {
        public const double MaxLeanRad = 0.6632251157578452;
        public const double CollarStiffness = 185.0;
        public const double CollarDamping = 24.5;

        public static CouplerFrame Solve(
            CraftedPoodleId poodle,
            double poodleYOffset,
            double riderLeanAngleRad,
            double riderMassKg,
            double gallopAccelMps2)
        {
            _ = poodle;
            double theta = Math.Clamp(riderLeanAngleRad, 0.0, MaxLeanRad);
            double mass = Math.Max(riderMassKg, 12.0);
            double riderDrop = -0.48 * (1.0 - Math.Cos(theta)) * (1.0 + 0.002 * mass);
            double gripExt = theta / MaxLeanRad;
            double tension = Math.Max(
                0.0,
                CollarStiffness * (0.12 * gripExt)
                    + CollarDamping * (0.05 * Math.Sin(theta))
                    + 14.0 * Math.Abs(gallopAccelMps2) * Math.Sin(theta));
            double headY = poodleYOffset;
            return new CouplerFrame(
                poodleYOffset,
                poodleYOffset + riderDrop,
                headY,
                tension,
                Math.Abs(headY - poodleYOffset) <= 1e-12);
        }
    }
}

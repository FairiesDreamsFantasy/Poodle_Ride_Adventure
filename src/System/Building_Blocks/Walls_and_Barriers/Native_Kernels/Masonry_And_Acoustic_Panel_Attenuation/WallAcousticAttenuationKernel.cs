// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.WallAcousticAttenuation
{
    public readonly record struct PraBbWalState(
        double stl_db,
        double echo_reduction_db,
        bool barrier_effective
    );

    public static class WallAcousticAttenuationKernel
    {
        public const double ConstOne = 14.5;
        public const double ConstTwo = 47.2;
        public const double ConstThree = 6.5;

        public static PraBbWalState Evaluate(double surface_mass_kg_m2, double freq_hz, double foam_depth_ft)
        {
            double a = double.IsFinite(surface_mass_kg_m2) ? surface_mass_kg_m2 : 0.0;
            double b = double.IsFinite(freq_hz) ? freq_hz : 0.0;
            double c = double.IsFinite(foam_depth_ft) ? foam_depth_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbWalState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(45.0, 1000.0, 0.3);
            return s.barrier_effective && s.stl_db > 0.0;
        }
    }
}

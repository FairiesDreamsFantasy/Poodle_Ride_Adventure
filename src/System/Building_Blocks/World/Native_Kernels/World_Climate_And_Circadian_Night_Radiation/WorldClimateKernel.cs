// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.WorldClimateRadiation
{
    public readonly record struct PraBbWldClmState(
        double direct_irradiance_wm2,
        double blue_light_scale_01,
        bool night_wellness_active
    );

    public static class WorldClimateKernel
    {
        public const double ConstOne = 1361.0;
        public const double ConstTwo = 16.0;
        public const double ConstThree = 3.0;

        public static PraBbWldClmState Evaluate(double hour_0_24, double cloud_cover_01, double air_mass)
        {
            double a = double.IsFinite(hour_0_24) ? hour_0_24 : 0.0;
            double b = double.IsFinite(cloud_cover_01) ? cloud_cover_01 : 0.0;
            double c = double.IsFinite(air_mass) ? air_mass : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbWldClmState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(20.0, 0.2, 1.5);
            return s.night_wellness_active && s.direct_irradiance_wm2 > 0.0;
        }
    }
}

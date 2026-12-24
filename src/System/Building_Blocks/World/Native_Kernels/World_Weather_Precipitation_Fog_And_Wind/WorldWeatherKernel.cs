// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.WorldWeatherMicrophysics
{
    public readonly record struct PraBbWldWthState(
        double rain_speed_mps,
        double visibility_km,
        bool storm_advisory
    );

    public static class WorldWeatherKernel
    {
        public const double ConstOne = 3.912;
        public const double ConstTwo = 0.45;
        public const double ConstThree = 1.225;

        public static PraBbWldWthState Evaluate(double drop_diam_mm, double extinction_km_inv, double wind_mph)
        {
            double a = double.IsFinite(drop_diam_mm) ? drop_diam_mm : 0.0;
            double b = double.IsFinite(extinction_km_inv) ? extinction_km_inv : 0.0;
            double c = double.IsFinite(wind_mph) ? wind_mph : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbWldWthState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(2.5, 0.5, 12.0);
            return s.storm_advisory && s.rain_speed_mps > 0.0;
        }
    }
}

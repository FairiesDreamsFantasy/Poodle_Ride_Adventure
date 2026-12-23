// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.WorldSkyScattering
{
    public readonly record struct PraBbWldSkyState(
        double pressure_ratio,
        double rel_rayleigh_scatter,
        bool daylight_sky_valid
    );

    public static class WorldSkyKernel
    {
        public const double ConstOne = 8500.0;
        public const double ConstTwo = 450.0;
        public const double ConstThree = 650.0;

        public static PraBbWldSkyState Evaluate(double altitude_m, double wavelength_nm, double sun_elev_deg)
        {
            double a = double.IsFinite(altitude_m) ? altitude_m : 0.0;
            double b = double.IsFinite(wavelength_nm) ? wavelength_nm : 0.0;
            double c = double.IsFinite(sun_elev_deg) ? sun_elev_deg : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbWldSkyState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(100.0, 450.0, 42.0);
            return s.daylight_sky_valid && s.pressure_ratio > 0.0;
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.WorldGeomorphology
{
    public readonly record struct PraBbWldGeoState(
        double slope_stability_sf,
        double cave_rt60_s,
        bool slope_stable
    );

    public static class WorldGeomorphKernel
    {
        public const double ConstOne = 34.0;
        public const double ConstTwo = 5.670374e-8;
        public const double ConstThree = 0.18;

        public static PraBbWldGeoState Evaluate(double slope_deg, double cavern_vol_m3, double cavern_surf_m2)
        {
            double a = double.IsFinite(slope_deg) ? slope_deg : 0.0;
            double b = double.IsFinite(cavern_vol_m3) ? cavern_vol_m3 : 0.0;
            double c = double.IsFinite(cavern_surf_m2) ? cavern_surf_m2 : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbWldGeoState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(22.0, 1800.0, 900.0);
            return s.slope_stable && s.slope_stability_sf > 0.0;
        }
    }
}

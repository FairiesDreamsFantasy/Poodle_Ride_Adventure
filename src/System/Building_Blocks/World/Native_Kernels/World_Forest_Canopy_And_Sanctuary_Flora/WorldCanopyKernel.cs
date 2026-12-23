// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.WorldCanopyFlora
{
    public readonly record struct PraBbWldCanState(
        double canopy_transmitted_par,
        double evap_index_01,
        bool flora_thriving
    );

    public static class WorldCanopyKernel
    {
        public const double ConstOne = 0.58;
        public const double ConstTwo = 0.82;
        public const double ConstThree = 0.24;

        public static PraBbWldCanState Evaluate(double leaf_area_idx, double incident_par, double soil_moisture_01)
        {
            double a = double.IsFinite(leaf_area_idx) ? leaf_area_idx : 0.0;
            double b = double.IsFinite(incident_par) ? incident_par : 0.0;
            double c = double.IsFinite(soil_moisture_01) ? soil_moisture_01 : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbWldCanState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(3.0, 800.0, 0.55);
            return s.flora_thriving && s.canopy_transmitted_par > 0.0;
        }
    }
}

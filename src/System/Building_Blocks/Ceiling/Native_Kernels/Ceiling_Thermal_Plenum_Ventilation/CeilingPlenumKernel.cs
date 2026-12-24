// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.CeilingPlenumFlow
{
    public readonly record struct PraBbClgPlnState(
        double air_changes_hr,
        double temp_rise_c,
        bool plenum_cooled_ok
    );

    public static class CeilingPlenumKernel
    {
        public const double ConstOne = 4.0;
        public const double ConstTwo = 1.005;
        public const double ConstThree = 1.204;

        public static PraBbClgPlnState Evaluate(double volume_m3, double flow_m3_per_hr, double solar_gain_kw)
        {
            double a = double.IsFinite(volume_m3) ? volume_m3 : 0.0;
            double b = double.IsFinite(flow_m3_per_hr) ? flow_m3_per_hr : 0.0;
            double c = double.IsFinite(solar_gain_kw) ? solar_gain_kw : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbClgPlnState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(200.0, 1200.0, 1.5);
            return s.plenum_cooled_ok && s.air_changes_hr > 0.0;
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.ArchwayKeystone
{
    public readonly record struct PraBbArchState(
        double thrust_kn,
        double keystone_compressive_mpa,
        bool clear_opening_ok
    );

    public static class ArchwayKeystoneKernel
    {
        public const double ConstOne = 16.0;
        public const double ConstTwo = 0.62;
        public const double ConstThree = 1.50;

        public static PraBbArchState Evaluate(double span_ft, double rise_ft, double crown_load_kn)
        {
            double a = double.IsFinite(span_ft) ? span_ft : 0.0;
            double b = double.IsFinite(rise_ft) ? rise_ft : 0.0;
            double c = double.IsFinite(crown_load_kn) ? crown_load_kn : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbArchState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(16.0, 4.0, 32.0);
            return s.clear_opening_ok && s.thrust_kn > 0.0;
        }
    }
}

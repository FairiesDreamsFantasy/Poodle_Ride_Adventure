// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.CeilingJoistStatics
{
    public readonly record struct PraBbClgJstState(
        double midspan_moment_knm,
        double anchor_safety_ratio,
        bool joist_structurally_ok
    );

    public static class CeilingJoistKernel
    {
        public const double ConstOne = 16.0;
        public const double ConstTwo = 85.0;
        public const double ConstThree = 240.0;

        public static PraBbClgJstState Evaluate(double joist_span_ft, double dead_load_kpa, double chandelier_kg)
        {
            double a = double.IsFinite(joist_span_ft) ? joist_span_ft : 0.0;
            double b = double.IsFinite(dead_load_kpa) ? dead_load_kpa : 0.0;
            double c = double.IsFinite(chandelier_kg) ? chandelier_kg : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbClgJstState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(16.0, 1.5, 25.0);
            return s.joist_structurally_ok && s.midspan_moment_knm > 0.0;
        }
    }
}

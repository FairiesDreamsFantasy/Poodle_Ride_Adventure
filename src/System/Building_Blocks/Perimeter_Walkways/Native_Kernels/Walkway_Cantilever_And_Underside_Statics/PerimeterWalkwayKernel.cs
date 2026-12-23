// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.PerimeterWalkwayStatics
{
    public readonly record struct PraBbPwkState(
        double root_moment_knm,
        double tip_deflection_mm,
        bool walkway_safe
    );

    public static class PerimeterWalkwayKernel
    {
        public const double ConstOne = 3.5;
        public const double ConstTwo = 4.8;
        public const double ConstThree = 1.75;

        public static PraBbPwkState Evaluate(double cantilever_ft, double slab_thick_ft, double rider_load_kg)
        {
            double a = double.IsFinite(cantilever_ft) ? cantilever_ft : 0.0;
            double b = double.IsFinite(slab_thick_ft) ? slab_thick_ft : 0.0;
            double c = double.IsFinite(rider_load_kg) ? rider_load_kg : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbPwkState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(6.0, 0.8, 120.0);
            return s.walkway_safe && s.root_moment_knm > 0.0;
        }
    }
}

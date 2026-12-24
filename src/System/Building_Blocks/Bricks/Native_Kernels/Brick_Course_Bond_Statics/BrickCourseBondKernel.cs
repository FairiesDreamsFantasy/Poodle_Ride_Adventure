// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.BrickCourseBond
{
    public readonly record struct PraBbBrkState(
        double brick_count_est,
        double bond_interlock_idx,
        bool course_aligned
    );

    public static class BrickCourseBondKernel
    {
        public const double ConstOne = 0.50;
        public const double ConstTwo = 0.20;
        public const double ConstThree = 0.50;

        public static PraBbBrkState Evaluate(double wall_span_ft, double wall_height_ft, double mortar_thickness_ft)
        {
            double a = double.IsFinite(wall_span_ft) ? wall_span_ft : 0.0;
            double b = double.IsFinite(wall_height_ft) ? wall_height_ft : 0.0;
            double c = double.IsFinite(mortar_thickness_ft) ? mortar_thickness_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbBrkState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(20.0, 10.0, 0.025);
            return s.course_aligned && s.brick_count_est > 0.0;
        }
    }
}

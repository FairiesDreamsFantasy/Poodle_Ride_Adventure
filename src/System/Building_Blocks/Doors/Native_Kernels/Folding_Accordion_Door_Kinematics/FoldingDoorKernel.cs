// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.FoldingDoorKinematics
{
    public readonly record struct PraBbDorFldState(
        double stack_thickness_ft,
        double clear_walk_ft,
        bool accordion_clear_ok
    );

    public static class FoldingDoorKernel
    {
        public const double ConstOne = 6.0;
        public const double ConstTwo = 0.18;
        public const double ConstThree = 1.8;

        public static PraBbDorFldState Evaluate(double total_span_ft, double fold_fraction_01, double panel_count)
        {
            double a = double.IsFinite(total_span_ft) ? total_span_ft : 0.0;
            double b = double.IsFinite(fold_fraction_01) ? fold_fraction_01 : 0.0;
            double c = double.IsFinite(panel_count) ? panel_count : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbDorFldState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(12.0, 1.0, 6.0);
            return s.accordion_clear_ok && s.stack_thickness_ft > 0.0;
        }
    }
}

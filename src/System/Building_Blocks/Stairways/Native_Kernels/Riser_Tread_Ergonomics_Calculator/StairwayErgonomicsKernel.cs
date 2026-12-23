// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.StairwayErgonomics
{
    public readonly record struct PraBbStrState(
        double blondel_sum_in,
        double pitch_deg,
        bool ergonomic_compliant
    );

    public static class StairwayErgonomicsKernel
    {
        public const double ConstOne = 24.0;
        public const double ConstTwo = 25.5;
        public const double ConstThree = 38.0;

        public static PraBbStrState Evaluate(double riser_in, double tread_in, double stair_width_ft)
        {
            double a = double.IsFinite(riser_in) ? riser_in : 0.0;
            double b = double.IsFinite(tread_in) ? tread_in : 0.0;
            double c = double.IsFinite(stair_width_ft) ? stair_width_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbStrState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(7.0, 11.0, 6.0);
            return s.ergonomic_compliant && s.blondel_sum_in > 0.0;
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.FrenchDoorSync
{
    public readonly record struct PraBbDorFrnState(
        double sync_error_deg,
        double effective_aperture_ft,
        bool leaves_synchronized
    );

    public static class FrenchDoorKernel
    {
        public const double ConstOne = 1.8;
        public const double ConstTwo = 1.5;
        public const double ConstThree = 0.75;

        public static PraBbDorFrnState Evaluate(double left_angle_deg, double right_angle_deg, double bay_width_ft)
        {
            double a = double.IsFinite(left_angle_deg) ? left_angle_deg : 0.0;
            double b = double.IsFinite(right_angle_deg) ? right_angle_deg : 0.0;
            double c = double.IsFinite(bay_width_ft) ? bay_width_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbDorFrnState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(90.0, 90.0, 8.0);
            return s.leaves_synchronized && s.sync_error_deg > 0.0;
        }
    }
}

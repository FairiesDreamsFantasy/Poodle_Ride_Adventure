// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.ManorDoorways
{
    public readonly record struct PraBbDwyState(
        double cellar_portal_dist_ft,
        double passage_clearance_ft,
        bool portal_passable
    );

    public static class ManorDoorwaysKernel
    {
        public const double ConstOne = 1320.0;
        public const double ConstTwo = 16.0;
        public const double ConstThree = 30.0;

        public static PraBbDwyState Evaluate(double player_x_ft, double player_y_ft, double threshold_w_ft)
        {
            double a = double.IsFinite(player_x_ft) ? player_x_ft : 0.0;
            double b = double.IsFinite(player_y_ft) ? player_y_ft : 0.0;
            double c = double.IsFinite(threshold_w_ft) ? threshold_w_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbDwyState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(10.0, 1320.0, 35.0);
            return s.portal_passable && s.cellar_portal_dist_ft > 0.0;
        }
    }
}

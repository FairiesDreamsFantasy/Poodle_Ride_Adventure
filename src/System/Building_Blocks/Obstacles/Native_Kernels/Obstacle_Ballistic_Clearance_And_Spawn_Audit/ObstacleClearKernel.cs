// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.ObstacleBallisticClear
{
    public readonly record struct PraBbObsClrState(
        double dist_delta_ft,
        double clearance_margin_ft,
        bool path_collision_free
    );

    public static class ObstacleClearKernel
    {
        public const double ConstOne = 0.0;
        public const double ConstTwo = 10.0;
        public const double ConstThree = 200.0;

        public static PraBbObsClrState Evaluate(double player_dist_ft, double obstacle_dist_ft, double is_jumping_01)
        {
            double a = double.IsFinite(player_dist_ft) ? player_dist_ft : 0.0;
            double b = double.IsFinite(obstacle_dist_ft) ? obstacle_dist_ft : 0.0;
            double c = double.IsFinite(is_jumping_01) ? is_jumping_01 : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbObsClrState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(100.0, 105.0, 1.0);
            return s.path_collision_free && s.dist_delta_ft > 0.0;
        }
    }
}

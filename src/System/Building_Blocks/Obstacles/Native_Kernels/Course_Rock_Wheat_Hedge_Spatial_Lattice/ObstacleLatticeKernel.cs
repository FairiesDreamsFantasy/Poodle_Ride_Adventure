// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.ObstacleSpatialLattice
{
    public readonly record struct PraBbObsLatState(
        double dist_to_obs_ft,
        double beep_interval_ms,
        bool in_alert_zone
    );

    public static class ObstacleLatticeKernel
    {
        public const double ConstOne = 328.0;
        public const double ConstTwo = 2624.0;
        public const double ConstThree = 100.0;

        public static PraBbObsLatState Evaluate(double current_dist_ft, double next_obs_dist_ft, double course_len_ft)
        {
            double a = double.IsFinite(current_dist_ft) ? current_dist_ft : 0.0;
            double b = double.IsFinite(next_obs_dist_ft) ? next_obs_dist_ft : 0.0;
            double c = double.IsFinite(course_len_ft) ? course_len_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbObsLatState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(520.0, 600.0, 5000.0);
            return s.in_alert_zone && s.dist_to_obs_ft > 0.0;
        }
    }
}

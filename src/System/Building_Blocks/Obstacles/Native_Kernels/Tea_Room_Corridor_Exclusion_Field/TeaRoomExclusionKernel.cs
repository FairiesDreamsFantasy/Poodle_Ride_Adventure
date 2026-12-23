// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.TeaRoomExclusion
{
    public readonly record struct PraBbObsTeaState(
        double corridor_margin_ft,
        double door_margin_ft,
        bool tearoom_passable
    );

    public static class TeaRoomExclusionKernel
    {
        public const double ConstOne = 200.0;
        public const double ConstTwo = 24.0;
        public const double ConstThree = 30.0;

        public static PraBbObsTeaState Evaluate(double table_y_ft, double table_radius_ft, double door_width_ft)
        {
            double a = double.IsFinite(table_y_ft) ? table_y_ft : 0.0;
            double b = double.IsFinite(table_radius_ft) ? table_radius_ft : 0.0;
            double c = double.IsFinite(door_width_ft) ? door_width_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbObsTeaState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(160.0, 8.0, 35.0);
            return s.tearoom_passable && s.corridor_margin_ft > 0.0;
        }
    }
}

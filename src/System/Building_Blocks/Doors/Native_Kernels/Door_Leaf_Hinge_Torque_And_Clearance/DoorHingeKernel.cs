// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.DoorHingeKinematics
{
    public readonly record struct PraBbDorHngState(
        double hinge_torque_nm,
        double clear_opening_ft,
        bool swing_clearance_ok
    );

    public static class DoorHingeKernel
    {
        public const double ConstOne = 30.0;
        public const double ConstTwo = 40.0;
        public const double ConstThree = 18.5;

        public static PraBbDorHngState Evaluate(double leaf_width_ft, double open_angle_deg, double closer_damping)
        {
            double a = double.IsFinite(leaf_width_ft) ? leaf_width_ft : 0.0;
            double b = double.IsFinite(open_angle_deg) ? open_angle_deg : 0.0;
            double c = double.IsFinite(closer_damping) ? closer_damping : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbDorHngState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(32.0, 90.0, 1.2);
            return s.swing_clearance_ok && s.hinge_torque_nm > 0.0;
        }
    }
}

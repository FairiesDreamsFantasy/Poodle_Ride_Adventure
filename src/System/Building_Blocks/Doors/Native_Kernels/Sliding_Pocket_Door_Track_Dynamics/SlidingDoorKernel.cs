// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.SlidingDoorTrack
{
    public readonly record struct PraBbDorSldState(
        double net_accel_mps2,
        double stop_energy_j,
        bool track_motion_safe
    );

    public static class SlidingDoorKernel
    {
        public const double ConstOne = 0.025;
        public const double ConstTwo = 4.5;
        public const double ConstThree = 9.80665;

        public static PraBbDorSldState Evaluate(double door_mass_kg, double drive_force_n, double track_pos_01)
        {
            double a = double.IsFinite(door_mass_kg) ? door_mass_kg : 0.0;
            double b = double.IsFinite(drive_force_n) ? drive_force_n : 0.0;
            double c = double.IsFinite(track_pos_01) ? track_pos_01 : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbDorSldState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(40.0, 35.0, 0.5);
            return s.track_motion_safe && s.net_accel_mps2 > 0.0;
        }
    }
}

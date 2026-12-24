// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.LobbyElevator
{
    public readonly record struct PraBbElvState(
        double hoist_velocity_fps,
        double beep_freq_hz,
        bool doors_interlocked
    );

    public static class LobbyElevatorKernel
    {
        public const double ConstOne = 12.0;
        public const double ConstTwo = 3.0;
        public const double ConstThree = 110.0;

        public static PraBbElvState Evaluate(double target_floor, double current_y_ft, double door_gap_px)
        {
            double a = double.IsFinite(target_floor) ? target_floor : 0.0;
            double b = double.IsFinite(current_y_ft) ? current_y_ft : 0.0;
            double c = double.IsFinite(door_gap_px) ? door_gap_px : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbElvState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(2.0, 0.0, 0.0);
            return s.doors_interlocked && s.hoist_velocity_fps > 0.0;
        }
    }
}

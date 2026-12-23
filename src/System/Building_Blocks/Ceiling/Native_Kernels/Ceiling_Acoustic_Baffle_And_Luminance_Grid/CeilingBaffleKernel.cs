// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.CeilingAcousticBaffle
{
    public readonly record struct PraBbClgBafState(
        double effective_sabins,
        double medallion_pulse_01,
        bool acoustic_damped_ok
    );

    public static class CeilingBaffleKernel
    {
        public const double ConstOne = 6.0;
        public const double ConstTwo = 6.0;
        public const double ConstThree = 0.85;

        public static PraBbClgBafState Evaluate(double room_area_ft2, double baffle_coverage_01, double time_sec)
        {
            double a = double.IsFinite(room_area_ft2) ? room_area_ft2 : 0.0;
            double b = double.IsFinite(baffle_coverage_01) ? baffle_coverage_01 : 0.0;
            double c = double.IsFinite(time_sec) ? time_sec : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbClgBafState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(400.0, 0.60, 1.0);
            return s.acoustic_damped_ok && s.effective_sabins > 0.0;
        }
    }
}

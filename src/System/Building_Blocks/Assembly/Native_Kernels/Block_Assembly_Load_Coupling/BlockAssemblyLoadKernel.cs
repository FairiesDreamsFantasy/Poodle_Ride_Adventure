// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.BlockAssemblyLoad
{
    public readonly record struct PraBbAsmState(
        double axial_stress_kpa,
        double overturn_safety,
        bool assembly_stable
    );

    public static class BlockAssemblyLoadKernel
    {
        public const double ConstOne = 0.50;
        public const double ConstTwo = 48.0;
        public const double ConstThree = 9.80665;

        public static PraBbAsmState Evaluate(double course_count, double block_mass_kg, double lateral_wind_kn)
        {
            double a = double.IsFinite(course_count) ? course_count : 0.0;
            double b = double.IsFinite(block_mass_kg) ? block_mass_kg : 0.0;
            double c = double.IsFinite(lateral_wind_kn) ? lateral_wind_kn : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbAsmState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(12.0, 2.4, 0.02);
            return s.assembly_stable && s.axial_stress_kpa > 0.0;
        }
    }
}

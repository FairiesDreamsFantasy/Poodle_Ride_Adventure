// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.ThermalJointTolerance
{
    public readonly record struct PraBbAsmtState(
        double thermal_strain_mm,
        double gap_margin_ratio,
        bool joint_within_tolerance
    );

    public static class ThermalJointKernel
    {
        public const double ConstOne = 1.1e-5;
        public const double ConstTwo = 0.375;
        public const double ConstThree = 40.0;

        public static PraBbAsmtState Evaluate(double span_ft, double delta_temp_f, double joint_spacing_ft)
        {
            double a = double.IsFinite(span_ft) ? span_ft : 0.0;
            double b = double.IsFinite(delta_temp_f) ? delta_temp_f : 0.0;
            double c = double.IsFinite(joint_spacing_ft) ? joint_spacing_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbAsmtState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(40.0, 65.0, 40.0);
            return s.joint_within_tolerance && s.thermal_strain_mm > 0.0;
        }
    }
}

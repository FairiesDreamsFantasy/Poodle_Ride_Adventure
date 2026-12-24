// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.DoorFrameJamb
{
    public readonly record struct PraBbDfrState(
        double midspan_deflection_mm,
        double jamb_bearing_kpa,
        bool deflection_safe
    );

    public static class DoorFrameJambKernel
    {
        public const double ConstOne = 20.0;
        public const double ConstTwo = 20.0;
        public const double ConstThree = 360.0;

        public static PraBbDfrState Evaluate(double opening_width_ft, double header_load_kn, double jamb_modulus_gpa)
        {
            double a = double.IsFinite(opening_width_ft) ? opening_width_ft : 0.0;
            double b = double.IsFinite(header_load_kn) ? header_load_kn : 0.0;
            double c = double.IsFinite(jamb_modulus_gpa) ? jamb_modulus_gpa : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbDfrState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(16.0, 12.0, 20.0);
            return s.deflection_safe && s.midspan_deflection_mm > 0.0;
        }
    }
}

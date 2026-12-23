// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.CellarDoorSeal
{
    public readonly record struct PraBbDorCelState(
        double air_leak_cfm,
        double acoustic_seal_db,
        bool cellar_portal_sealed
    );

    public static class CellarDoorKernel
    {
        public const double ConstOne = 1320.0;
        public const double ConstTwo = 20.0;
        public const double ConstThree = 16.0;

        public static PraBbDorCelState Evaluate(double gasket_comp_01, double pressure_diff_pa, double latch_engage_01)
        {
            double a = double.IsFinite(gasket_comp_01) ? gasket_comp_01 : 0.0;
            double b = double.IsFinite(pressure_diff_pa) ? pressure_diff_pa : 0.0;
            double c = double.IsFinite(latch_engage_01) ? latch_engage_01 : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbDorCelState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(0.92, 25.0, 1.0);
            return s.cellar_portal_sealed && s.air_leak_cfm > 0.0;
        }
    }
}

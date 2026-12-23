// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.CeilingVaultOptics
{
    public readonly record struct PraBbClgVltState(
        double catenary_z_ft,
        double aspect_lux_factor,
        bool vault_clearance_ok
    );

    public static class CeilingVaultKernel
    {
        public const double ConstOne = 10.0;
        public const double ConstTwo = 4.0;
        public const double ConstThree = 4.0;

        public static PraBbClgVltState Evaluate(double norm_x_01, double vault_rise_ft, double panel_depth_ft)
        {
            double a = double.IsFinite(norm_x_01) ? norm_x_01 : 0.0;
            double b = double.IsFinite(vault_rise_ft) ? vault_rise_ft : 0.0;
            double c = double.IsFinite(panel_depth_ft) ? panel_depth_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbClgVltState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(0.0, 4.0, 0.5);
            return s.vault_clearance_ok && s.catenary_z_ft > 0.0;
        }
    }
}

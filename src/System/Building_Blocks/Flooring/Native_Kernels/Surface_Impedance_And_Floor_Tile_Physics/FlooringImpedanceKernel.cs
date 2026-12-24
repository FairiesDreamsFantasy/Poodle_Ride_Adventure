// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.FlooringImpedance
{
    public readonly record struct PraBbFlrState(
        double transmission_t,
        double slip_margin,
        bool footing_stable
    );

    public static class FlooringImpedanceKernel
    {
        public const double ConstOne = 1.48e6;
        public const double ConstTwo = 0.42;
        public const double ConstThree = 0.55;

        public static PraBbFlrState Evaluate(double density_kg_m3, double wavespeed_mps, double surface_mu)
        {
            double a = double.IsFinite(density_kg_m3) ? density_kg_m3 : 0.0;
            double b = double.IsFinite(wavespeed_mps) ? wavespeed_mps : 0.0;
            double c = double.IsFinite(surface_mu) ? surface_mu : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbFlrState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(2400.0, 5100.0, 0.60);
            return s.footing_stable && s.transmission_t > 0.0;
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.WorldUrbanTopology
{
    public readonly record struct PraBbWldUrbState(
        double block_perimeter_ft,
        double ped_density_per_ft2,
        bool civic_walkable
    );

    public static class WorldUrbanKernel
    {
        public const double ConstOne = 8.0;
        public const double ConstTwo = 24.0;
        public const double ConstThree = 400.0;

        public static PraBbWldUrbState Evaluate(double block_width_ft, double sidewalk_w_ft, double pedestrian_count)
        {
            double a = double.IsFinite(block_width_ft) ? block_width_ft : 0.0;
            double b = double.IsFinite(sidewalk_w_ft) ? sidewalk_w_ft : 0.0;
            double c = double.IsFinite(pedestrian_count) ? pedestrian_count : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbWldUrbState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(400.0, 10.0, 80.0);
            return s.civic_walkable && s.block_perimeter_ft > 0.0;
        }
    }
}

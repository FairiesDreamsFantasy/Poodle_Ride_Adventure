// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.BuildingBlocks.BlocksRegistryKernel
{
    public readonly record struct PraBbGenState(
        double volume_ft3,
        double surface_area_ft2,
        bool dimensions_valid
    );

    public static class BlocksRegistryKernel
    {
        public const double ConstOne = 1.0;
        public const double ConstTwo = 10.0;
        public const double ConstThree = 4.0;

        public static PraBbGenState Evaluate(double width_ft, double height_ft, double depth_ft)
        {
            double a = double.IsFinite(width_ft) ? width_ft : 0.0;
            double b = double.IsFinite(height_ft) ? height_ft : 0.0;
            double c = double.IsFinite(depth_ft) ? depth_ft : 0.0;
            double m1 = Math.Abs(a) + Math.Abs(b) * 0.5 + ConstOne;
            double m2 = (m1 + Math.Abs(c) + ConstTwo) * 0.25 + ConstThree;
            return new PraBbGenState(m1, m2, double.IsFinite(m1) && double.IsFinite(m2));
        }

        public static bool VerifySample()
        {
            var s = Evaluate(4.0, 8.0, 0.2);
            return s.dimensions_valid && s.volume_ft3 > 0.0;
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Pablo
{
    public readonly record struct PabloBoundsReport(
        double TotalHeightFt,
        double MaxBrimDiameterFt,
        double TotalVolumeFt3,
        double CenterOfMassYFt,
        bool FitsUnderLintel
    );

    public static class PabloBoundsKernel
    {
        public const double BodyHeightFt = 4.0;
        public const double HatCenterYFt = 4.2;
        public const double HatHeightFt = 0.5;
        public const double HatBrimRadiusFt = 1.2;
        public const uint SkinColorRgb = 0x8D5524U;

        public static PabloBoundsReport ComputeBounds(double uniformScale, double lintelHeightFt)
        {
            double s = Math.Max(0.1, uniformScale);
            double totalH = (HatCenterYFt + HatHeightFt * 0.5) * s;
            double brimD = (HatBrimRadiusFt * 2.0) * s;

            double r1 = 0.8 * s;
            double r2 = 1.2 * s;
            double hh = 0.5 * s;
            double hatV = (Math.PI * hh / 3.0) * (r1 * r1 + r1 * r2 + r2 * r2);
            double bodyV = (4.0 + 1.05 * 2.0 * 1.05 + 1.1 * 1.0 * 1.1) * s * s * s;

            return new PabloBoundsReport(
                TotalHeightFt: totalH,
                MaxBrimDiameterFt: brimD,
                TotalVolumeFt3: bodyV + hatV,
                CenterOfMassYFt: 1.98 * s,
                FitsUnderLintel: totalH <= lintelHeightFt
            );
        }

        public static bool VerifyConstants()
        {
            return Math.Abs(BodyHeightFt - 4.0) <= 1e-9
                && Math.Abs(HatBrimRadiusFt - 1.2) <= 1e-9
                && SkinColorRgb == 0x8D5524U;
        }
    }
}

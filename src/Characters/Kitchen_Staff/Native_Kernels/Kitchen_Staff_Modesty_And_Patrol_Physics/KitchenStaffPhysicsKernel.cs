// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.KitchenStaff
{
    public enum KitchenStaffRole
    {
        FemaleCook = 0,
        GeneralStaff = 1
    }

    public readonly record struct KitchenStaffRenderState(
        double IdleBobPx,
        double DressWidthPx,
        double DressHeightPx,
        double ApronWidthPx,
        double ApronHeightPx,
        uint ApronHexRgb,
        bool HasRastafarianHeadwrap,
        bool IsBabylonFree,
        bool NorthWallPipeSafe
    );

    public static class KitchenStaffPhysicsKernel
    {
        public const int CookCount = 8;

        public static KitchenStaffRenderState EvalPose(
            KitchenStaffRole role,
            double scale,
            double timeMs,
            double distToDishwasherNorthWallFt
        )
        {
            double s = Math.Max(0.1, scale);
            if (role == KitchenStaffRole.FemaleCook)
            {
                return new KitchenStaffRenderState(
                    IdleBobPx: Math.Sin(timeMs * 0.005) * 2.0,
                    DressWidthPx: 40.0 * s,
                    DressHeightPx: 50.0 * s,
                    ApronWidthPx: 24.0 * s,
                    ApronHeightPx: 40.0 * s,
                    ApronHexRgb: 0x4B0082U,
                    HasRastafarianHeadwrap: true,
                    IsBabylonFree: true,
                    NorthWallPipeSafe: distToDishwasherNorthWallFt >= 3.0
                );
            }

            return new KitchenStaffRenderState(
                IdleBobPx: Math.Cos(timeMs * 0.004) * 2.0,
                DressWidthPx: 30.0 * s,
                DressHeightPx: 45.0 * s,
                ApronWidthPx: 0.0,
                ApronHeightPx: 0.0,
                ApronHexRgb: 0xFFFFFFU,
                HasRastafarianHeadwrap: false,
                IsBabylonFree: true,
                NorthWallPipeSafe: distToDishwasherNorthWallFt >= 3.0
            );
        }

        public static bool VerifyEightCooksCompliant()
        {
            for (int i = 0; i < CookCount; i++)
            {
                KitchenStaffRenderState st = EvalPose(KitchenStaffRole.FemaleCook, 1.0, i * 125.0, 4.5);
                if (!st.IsBabylonFree || !st.HasRastafarianHeadwrap || st.ApronHexRgb != 0x4B0082U)
                {
                    return false;
                }
            }
            return true;
        }
    }
}

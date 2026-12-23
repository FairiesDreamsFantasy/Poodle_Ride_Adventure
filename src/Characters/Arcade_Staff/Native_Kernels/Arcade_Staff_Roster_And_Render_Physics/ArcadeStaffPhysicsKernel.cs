#nullable enable
// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Characters.ArcadeStaff
{
    public enum ArcadeStaffGender
    {
        Female = 0,
        Male = 1
    }

    public readonly record struct ArcadeStaffSpec(
        int VariantId,
        string Name,
        ArcadeStaffGender Gender,
        double HeightFeet,
        bool IsBabylonFree,
        double BobFreqRadPerMs,
        double BobAmpPx,
        uint PrimaryHexRgb,
        uint AccentHexRgb
    );

    public readonly record struct ArcadeStaffRenderPose(
        int VariantId,
        double VerticalBobPx,
        double ScaledHeightPx,
        double ScaledWidthPx,
        double PatrolClearanceFt,
        bool FitsArcadeAlcove,
        bool IsBabylonFree
    );

    public static class ArcadeStaffPhysicsKernel
    {
        public static readonly IReadOnlyList<ArcadeStaffSpec> Roster = new[]
        {
            new ArcadeStaffSpec(1, "Althea Rose", ArcadeStaffGender.Female, 6.2, true, 0.005, 3.0, 0x4B0082U, 0xFF0055U),
            new ArcadeStaffSpec(2, "Zola Amelia", ArcadeStaffGender.Female, 7.5, true, 0.005, 2.5, 0xFF8800U, 0x00CCFFU),
            new ArcadeStaffSpec(3, "Nesta Shoshana", ArcadeStaffGender.Female, 5.8, true, 0.005, 2.5, 0x00A86BU, 0xFF2244U),
            new ArcadeStaffSpec(4, "Chandra Priya", ArcadeStaffGender.Female, 6.9, true, 0.0045, 2.4, 0xB22222U, 0xFFD700U),
            new ArcadeStaffSpec(5, "Marcus Jah-B", ArcadeStaffGender.Male, 3.0, true, 0.006, 2.0, 0x2E8B57U, 0xFFD700U),
            new ArcadeStaffSpec(6, "Kenzo Shinto", ArcadeStaffGender.Male, 5.5, true, 0.005, 2.2, 0xFFFFFFU, 0xD4AF37U),
            new ArcadeStaffSpec(7, "Bhalendra Dev", ArcadeStaffGender.Male, 8.0, true, 0.004, 3.2, 0xFF9933U, 0xFFD700U),
            new ArcadeStaffSpec(8, "Little Rahula", ArcadeStaffGender.Male, 2.0, true, 0.008, 1.5, 0xA80000U, 0xFFEA00U)
        };

        public static ArcadeStaffSpec? GetSpec(int variantId)
        {
            if (variantId < 1 || variantId > Roster.Count) return null;
            return Roster[variantId - 1];
        }

        public static ArcadeStaffRenderPose EvaluatePose(
            int variantId,
            double scale,
            double timeMs,
            double alcoveHeightFt
        )
        {
            ArcadeStaffSpec? opt = GetSpec(variantId);
            if (opt is null)
            {
                return new ArcadeStaffRenderPose(0, 0.0, 0.0, 0.0, 0.0, false, false);
            }

            ArcadeStaffSpec spec = opt.Value;
            double safeScale = Math.Max(0.1, scale);
            double phase = timeMs * spec.BobFreqRadPerMs;
            double bob = spec.VariantId == 8
                ? Math.Cos(phase) * spec.BobAmpPx
                : Math.Sin(phase) * spec.BobAmpPx;

            double scaledH = spec.HeightFeet * 17.5 * safeScale;
            double ratio = spec.VariantId == 8 ? 0.37 : 0.25;
            double scaledW = scaledH * ratio;
            double clearance = Math.Max(1.5, spec.HeightFeet * 0.45);

            return new ArcadeStaffRenderPose(
                VariantId: spec.VariantId,
                VerticalBobPx: bob,
                ScaledHeightPx: scaledH,
                ScaledWidthPx: scaledW,
                PatrolClearanceFt: clearance,
                FitsArcadeAlcove: (spec.HeightFeet + 0.5) <= alcoveHeightFt,
                IsBabylonFree: spec.IsBabylonFree
            );
        }

        public static bool VerifyRosterIntegrity()
        {
            foreach (ArcadeStaffSpec spec in Roster)
            {
                if (!spec.IsBabylonFree) return false;
                if (spec.HeightFeet < 2.0 || spec.HeightFeet > 8.0) return false;
            }
            return true;
        }
    }
}

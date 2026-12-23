// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Alvita
{
    public readonly record struct EquinePose(
        double ShoulderYFt,
        double HeadYFt,
        double NeckLiftFt,
        double StridePhaseRad,
        double CoatManeContrastRatio,
        double EyeCoatDeltaLuma,
        bool DoorwayClearanceOk
    );

    public static class AlvitaEquineKernel
    {
        public const double ShoulderHeightFt = 5.25;
        public const double HeadHeightFt = 7.0;
        public const uint PonyColorRgb = 0xF48FB1U;
        public const uint ManeColorRgb = 0xFFFFFFU;
        public const uint EyeColorRgb = 0x03A9F4U;

        private static double ChannelToLinear(byte ch)
        {
            double c = ch / 255.0;
            return c <= 0.04045 ? (c / 12.92) : Math.Pow((c + 0.055) / 1.055, 2.4);
        }

        public static double RelativeLuminance(uint hexRgb)
        {
            double r = ChannelToLinear((byte)((hexRgb >> 16) & 0xFF));
            double g = ChannelToLinear((byte)((hexRgb >> 8) & 0xFF));
            double b = ChannelToLinear((byte)(hexRgb & 0xFF));
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        }

        public static EquinePose EvalPose(
            double gaitPhaseRad,
            double speedFps,
            double overheadClearanceFt
        )
        {
            double amp = Math.Min(0.22, Math.Max(0.0, speedFps) * 0.012);
            double bob = Math.Sin(gaitPhaseRad) * amp;
            double shoulderY = ShoulderHeightFt + bob;
            double headY = HeadHeightFt + bob * 0.85;

            double lPony = RelativeLuminance(PonyColorRgb);
            double lMane = RelativeLuminance(ManeColorRgb);
            double lEye = RelativeLuminance(EyeColorRgb);
            double hi = Math.Max(lPony, lMane);
            double lo = Math.Min(lPony, lMane);

            return new EquinePose(
                ShoulderYFt: shoulderY,
                HeadYFt: headY,
                NeckLiftFt: headY - shoulderY,
                StridePhaseRad: gaitPhaseRad,
                CoatManeContrastRatio: (hi + 0.05) / (lo + 0.05),
                EyeCoatDeltaLuma: Math.Abs(lPony - lEye),
                DoorwayClearanceOk: headY <= overheadClearanceFt
            );
        }

        public static bool VerifyConstants()
        {
            return Math.Abs(ShoulderHeightFt - 5.25) <= 1e-9
                && Math.Abs(HeadHeightFt - 7.0) <= 1e-9
                && PonyColorRgb == 0xF48FB1U
                && ManeColorRgb == 0xFFFFFFU
                && EyeColorRgb == 0x03A9F4U;
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Kinematics
{
    public readonly record struct TerrainSample(
        double GroundFrontYM,
        double GroundRearYM,
        double WheelbaseM,
        double PoodleYM,
        double RiderLeanYM,
        double RiderLeanForwardRad,
        double XOffsetFt,
        bool IsSkyRampZone
    );

    public readonly record struct SpinePose(
        double ShoulderYM,
        double HipYM,
        double MidSpineYM,
        double BodyPitchRad,
        double NeckCompensationRad,
        double HeadYM,
        double LimbExtensionFlM,
        double LimbExtensionRlM,
        bool OnSkyRamp
    );

    public static class SpineSlopeIkKernel
    {
        public const double SkyRampWidthFt = 19.5;

        public static bool IsInsideSkyRamp(double xOffsetFt) =>
            Math.Abs(xOffsetFt) <= 0.5 * SkyRampWidthFt;

        public static SpinePose SolvePose(in TerrainSample s, double nominalLegLenM = 0.42)
        {
            double wb = Math.Max(0.25, s.WheelbaseM);
            double leg = Math.Max(0.18, nominalLegLenM);
            double pitch = Math.Clamp(Math.Atan2(s.GroundFrontYM - s.GroundRearYM, wb), -0.68, 0.68);
            double midGround = 0.5 * (s.GroundFrontYM + s.GroundRearYM);
            double leanSag = 0.06 * Math.Sin(Math.Max(0.0, s.RiderLeanForwardRad));
            double shoulderY = s.GroundFrontYM + leg - 0.5 * leanSag;
            double hipY = s.GroundRearYM + leg;
            double midY = midGround + leg - leanSag;
            return new SpinePose(
                shoulderY,
                hipY,
                midY,
                pitch,
                -pitch,
                s.PoodleYM,
                Math.Max(0.10, shoulderY - s.GroundFrontYM),
                Math.Max(0.10, hipY - s.GroundRearYM),
                s.IsSkyRampZone && IsInsideSkyRamp(s.XOffsetFt)
            );
        }

        public static double EvalBezierY(in SpinePose pose, double s01)
        {
            double s = Math.Clamp(s01, 0.0, 1.0);
            double u = 1.0 - s;
            double ctrlY = 2.0 * pose.MidSpineYM - 0.5 * (pose.HipYM + pose.ShoulderYM);
            return (u * u * pose.HipYM) + (2.0 * u * s * ctrlY) + (s * s * pose.ShoulderYM);
        }
    }
}

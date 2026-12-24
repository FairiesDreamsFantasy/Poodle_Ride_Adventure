// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Quadruped Animation Kinematics Bridge (C# 12)

using System;

namespace PoodleRideAdventure.System.Visuals.Kinematics
{
    public enum PoodleProfileId : byte
    {
        Abigay = 0,
        AnninneAmelia = 1,
        Dymond = 2,
        Abigail = 3,
        BabylonianIsolated = 4
    }

    public enum GaitTier : byte
    {
        Idle = 0,
        VerySlowNyhabinghi = 1,
        SlowNyhabinghi = 2,
        Walk = 3,
        Trot = 4,
        Gallop123 = 5
    }

    public readonly struct QuadrupedPose
    {
        public double PoodleYOffset { get; init; }
        public double HeadYOffset { get; init; }
        public double FrontLeftPhase { get; init; }
        public double FrontRightPhase { get; init; }
        public double HindLeftPhase { get; init; }
        public double HindRightPhase { get; init; }
        public double TailAngleDeg { get; init; }
        public byte GallopBeat { get; init; }
        public bool UsesCraftedArchitecture { get; init; }
    }

    public readonly struct JumpArcSample
    {
        public double HeightFt { get; init; }
        public double VerticalVelFps { get; init; }
        public double PitchRad { get; init; }
        public double Progress { get; init; }
        public bool ForepawWindow { get; init; }
        public bool HindpawWindow { get; init; }
        public bool Landed { get; init; }
    }

    public static class AnimationKinematicsBridge
    {
        public const double StdAGallopPeriodMs = 400.0;
        public const double StdAAGallopPeriodMs = 300.0;
        public const double AnninneTailStanceDeg = 45.0;
        public const double GravityFps2 = 32.174;

        public static double GetGallopPeriodMs(PoodleProfileId profile) => profile switch
        {
            PoodleProfileId.Abigail => StdAAGallopPeriodMs,
            PoodleProfileId.Abigay or PoodleProfileId.AnninneAmelia or PoodleProfileId.Dymond => StdAGallopPeriodMs,
            _ => 0.0
        };

        public static QuadrupedPose EvaluateGaitPose(
            PoodleProfileId profile,
            GaitTier gait,
            double elapsedMs,
            double riderLeanRad)
        {
            _ = riderLeanRad; // Head Stability invariant: head elevation ignores rider lean
            if (profile == PoodleProfileId.BabylonianIsolated)
            {
                double jerky = ((int)(elapsedMs / 135.0) % 2 == 0) ? 0.12 : -0.09;
                return new QuadrupedPose
                {
                    PoodleYOffset = jerky,
                    HeadYOffset = jerky,
                    TailAngleDeg = 12.0,
                    UsesCraftedArchitecture = false
                };
            }

            double tailDeg = profile == PoodleProfileId.AnninneAmelia ? AnninneTailStanceDeg : 38.0;
            if (gait == GaitTier.Idle)
            {
                double breathe = 0.025 * Math.Sin(elapsedMs * 0.0025);
                return new QuadrupedPose
                {
                    PoodleYOffset = breathe,
                    HeadYOffset = breathe,
                    TailAngleDeg = tailDeg,
                    UsesCraftedArchitecture = true
                };
            }

            (double periodMs, double bounce) = gait switch
            {
                GaitTier.VerySlowNyhabinghi => (1120.0, 0.05),
                GaitTier.SlowNyhabinghi => (860.0, 0.07),
                GaitTier.Walk => (640.0, 0.09),
                GaitTier.Trot => (480.0, 0.14),
                GaitTier.Gallop123 => (GetGallopPeriodMs(profile), 0.24),
                _ => (640.0, 0.09)
            };

            double norm = (Math.Max(0.0, elapsedMs) % periodMs) / periodMs;
            double rad = norm * 2.0 * Math.PI;

            double fl, fr, hl, hr, yOff;
            byte beat = 0;

            if (gait == GaitTier.Gallop123)
            {
                hl = Math.Sin(rad);
                hr = Math.Sin(rad - 0.65);
                fl = Math.Sin(rad - 1.55);
                fr = Math.Sin(rad - 2.15);
                yOff = bounce * Math.Abs(Math.Sin(rad));
                beat = norm < 0.30 ? (byte)1 : (norm < 0.60 ? (byte)2 : (byte)3);
            }
            else if (gait is GaitTier.VerySlowNyhabinghi or GaitTier.SlowNyhabinghi)
            {
                double pulse = 0.65 * Math.Sin(rad) + 0.35 * Math.Sin(2.0 * rad);
                fl = Math.Sin(rad);
                hr = Math.Sin(rad + Math.PI * 0.5);
                fr = Math.Sin(rad + Math.PI);
                hl = Math.Sin(rad + Math.PI * 1.5);
                yOff = bounce * Math.Abs(pulse);
            }
            else
            {
                fl = Math.Sin(rad);
                hr = Math.Sin(rad);
                fr = Math.Sin(rad + Math.PI);
                hl = Math.Sin(rad + Math.PI);
                yOff = bounce * Math.Abs(Math.Sin(rad));
            }

            return new QuadrupedPose
            {
                PoodleYOffset = yOff,
                HeadYOffset = yOff,
                FrontLeftPhase = fl,
                FrontRightPhase = fr,
                HindLeftPhase = hl,
                HindRightPhase = hr,
                TailAngleDeg = tailDeg,
                GallopBeat = beat,
                UsesCraftedArchitecture = true
            };
        }

        public static JumpArcSample EvaluateJumpArc(
            PoodleProfileId profile,
            double initialVelFps,
            double forwardSpeedFps,
            double timeSinceLaunchSec)
        {
            if (profile == PoodleProfileId.BabylonianIsolated || initialVelFps <= 0.0)
            {
                return new JumpArcSample { Landed = true };
            }

            double t = Math.Max(0.0, timeSinceLaunchSec);
            double flightSec = (2.0 * initialVelFps) / GravityFps2;
            double height = initialVelFps * t - 0.5 * GravityFps2 * t * t;
            double vel = initialVelFps - GravityFps2 * t;

            if (height <= 0.0 && t > 0.0)
            {
                double postMs = (t - flightSec) * 1000.0;
                return new JumpArcSample
                {
                    Progress = 1.0,
                    Landed = true,
                    ForepawWindow = postMs >= 0.0 && postMs <= 28.0,
                    HindpawWindow = postMs >= 42.0 && postMs <= 82.0
                };
            }

            return new JumpArcSample
            {
                HeightFt = Math.Max(0.0, height),
                VerticalVelFps = vel,
                PitchRad = Math.Atan2(vel, Math.Max(1.0, forwardSpeedFps)) * 0.35,
                Progress = flightSec > 1e-6 ? t / flightSec : 0.0,
                Landed = false
            };
        }
    }
}

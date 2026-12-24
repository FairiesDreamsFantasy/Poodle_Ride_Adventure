// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Spatial HRTF & Dynamic Echo Bridge (C# 12)
// NaN-proof 3D spatial attenuation, Woodworth ITD, spherical head-shadow ILD,
// 5.1/7.1 VBAP surround panning, and protected 120/250ms & 150/300ms character echoes.

#nullable enable

using System;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.SpatialHrtfAndEcho;

public enum DistanceAttenuationModel { Inverse = 0, Linear = 1, Exponential = 2 }

public enum EchoCharacterId { Abigay = 0, AnninneAmelia = 1, Dymond = 2, Abigail = 3 }

public enum EchoAreaClass { FoyerGrand = 0, ChamberIndoor = 1, PorchSemiOpen = 2, GardenOpen = 3, DryBypass = 4 }

public readonly record struct Vec3D(double X, double Y, double Z)
{
    public static Vec3D operator -(Vec3D a, Vec3D b) => new(a.X - b.X, a.Y - b.Y, a.Z - b.Z);
    public double Dot(Vec3D o) => X * o.X + Y * o.Y + Z * o.Z;
    public Vec3D Cross(Vec3D o) => new(Y * o.Z - Z * o.Y, Z * o.X - X * o.Z, X * o.Y - Y * o.X);
    public double Length() => Math.Sqrt(Dot(this));
    public Vec3D Normalize(Vec3D fallback)
    {
        double lenSq = Dot(this);
        if (!double.IsFinite(lenSq) || lenSq < 1.0e-12) return fallback;
        double inv = 1.0 / Math.Sqrt(lenSq);
        return new(X * inv, Y * inv, Z * inv);
    }
}

public sealed record EchoProfileSpec(
    bool Enabled,
    double PrimaryDelayMs,
    double SecondaryDelayMs,
    double PrimaryGain,
    double SecondaryGain,
    double Feedback,
    double HighDampingCutoffHz);

public sealed record SpatialSolutionSpec(
    double DistanceMeters,
    double AzimuthRad,
    double ElevationRad,
    double DistanceGain,
    double ItdSeconds,
    double IldLeftGain,
    double IldRightGain,
    double StereoLeftGain,
    double StereoRightGain,
    double DopplerPitchRatio,
    double[] Surround51,
    double[] Surround71);

public static class SpatialHrtfAndEchoBridge
{
    public const double SpeedOfSoundMps = 343.2;
    public const double HeadRadiusM = 0.0875;
    public const double MinRefDistanceM = 1.0;
    public const double MaxDistanceM = 10000.0;

    [DllImport("pra_spatial_hrtf_and_echo", CallingConvention = CallingConvention.Cdecl)]
    public static extern double pra_spatial_woodworth_itd(double azimuthRad);

    public static double DistanceAttenuation(double distanceM, double refDist, double maxDist, double rolloff, DistanceAttenuationModel model)
    {
        double r = Math.Clamp(refDist, MinRefDistanceM, MaxDistanceM);
        double m = Math.Clamp(maxDist, r + 1.0, MaxDistanceM * 10.0);
        double k = Math.Clamp(rolloff, 0.0, 10.0);
        double d = Math.Clamp(double.IsFinite(distanceM) ? Math.Abs(distanceM) : r, r, m);
        return model switch
        {
            DistanceAttenuationModel.Linear => Math.Clamp(1.0 - k * ((d - r) / Math.Max(m - r, 1.0e-6)), 0.0, 1.0),
            DistanceAttenuationModel.Exponential => Math.Clamp(Math.Pow(d / r, -k), 0.0, 1.0),
            _ => Math.Clamp(r / Math.Max(r + k * (d - r), 1.0e-6), 0.0, 1.0),
        };
    }

    public static double WoodworthItd(double azimuthRad)
    {
        double az = Math.Clamp(azimuthRad, -Math.PI, Math.PI);
        double absAz = Math.Abs(az);
        double theta = absAz <= Math.PI * 0.5 ? absAz : Math.PI - absAz;
        double itd = (HeadRadiusM / SpeedOfSoundMps) * (theta + Math.Sin(theta));
        return az >= 0.0 ? itd : -itd;
    }

    public static (double Left, double Right) HeadShadowIld(double azimuthRad)
    {
        double s = Math.Sin(Math.Clamp(azimuthRad, -Math.PI, Math.PI));
        return (Math.Clamp(0.74 - 0.26 * s, 0.35, 1.0), Math.Clamp(0.74 + 0.26 * s, 0.35, 1.0));
    }

    public static EchoProfileSpec ResolveEchoProfile(EchoCharacterId character, EchoAreaClass area)
    {
        double pMs = character == EchoCharacterId.AnninneAmelia ? 120.0 : 150.0;
        double sMs = character == EchoCharacterId.AnninneAmelia ? 250.0 : 300.0;
        return area switch
        {
            EchoAreaClass.FoyerGrand => new(true, pMs, sMs, 0.34, 0.21, 0.26, 4600.0),
            EchoAreaClass.ChamberIndoor => new(true, pMs, sMs, 0.24, 0.13, 0.18, 3800.0),
            EchoAreaClass.PorchSemiOpen => new(true, pMs, sMs, 0.14, 0.07, 0.09, 3100.0),
            EchoAreaClass.GardenOpen => new(true, pMs, sMs, 0.08, 0.03, 0.04, 2500.0),
            _ => new(false, pMs, sMs, 0.0, 0.0, 0.0, 8000.0),
        };
    }

    public static double[] SolveVbapRing(double azimuthRad, double[] speakerAnglesDeg, int[] map, int channels)
    {
        var gains = new double[channels];
        double deg = Math.Clamp(azimuthRad, -Math.PI, Math.PI) * (180.0 / Math.PI);
        while (deg > 180.0) deg -= 360.0;
        while (deg <= -180.0) deg += 360.0;

        for (int i = 0; i < speakerAnglesDeg.Length; i++)
        {
            double a0 = speakerAnglesDeg[i];
            double a1 = speakerAnglesDeg[(i + 1) % speakerAnglesDeg.Length];
            double span = a1 - a0;
            if (span <= 0.0) span += 360.0;
            double rel = deg - a0;
            if (rel < 0.0) rel += 360.0;
            if (rel <= span + 1.0e-6)
            {
                double t = Math.Clamp(rel / span, 0.0, 1.0);
                gains[map[i]] = Math.Cos(t * 0.5 * Math.PI);
                gains[map[(i + 1) % speakerAnglesDeg.Length]] = Math.Sin(t * 0.5 * Math.PI);
                gains[3] = 0.25;
                return gains;
            }
        }
        gains[map[0]] = 1.0;
        gains[3] = 0.25;
        return gains;
    }

    public static SpatialSolutionSpec SolveSpatial(
        Vec3D listenerPos, Vec3D listenerFwd, Vec3D listenerUp, Vec3D listenerVel,
        Vec3D sourcePos, Vec3D sourceVel,
        double refDist = 1.0, double maxDist = 10000.0, double rolloff = 1.0,
        DistanceAttenuationModel model = DistanceAttenuationModel.Inverse)
    {
        var fwd = listenerFwd.Normalize(new(0, 0, -1));
        var up = listenerUp.Normalize(new(0, 1, 0));
        var right = fwd.Cross(up).Normalize(new(1, 0, 0));
        var rel = sourcePos - listenerPos;
        double dist = rel.Length();
        double lx = rel.Dot(right), ly = rel.Dot(up), lz = rel.Dot(fwd);
        double az = dist > 1.0e-6 ? Math.Atan2(lx, lz) : 0.0;
        double el = dist > 1.0e-6 ? Math.Atan2(ly, Math.Hypot(lx, lz)) : 0.0;
        double distGain = DistanceAttenuation(dist, refDist, maxDist, rolloff, model);
        var (ildL, ildR) = HeadShadowIld(az);
        double panAngle = (Math.Clamp(Math.Sin(az), -1.0, 1.0) + 1.0) * 0.25 * Math.PI;

        double doppler = 1.0;
        if (dist > 1.0e-4)
        {
            var dir = new Vec3D(rel.X / dist, rel.Y / dist, rel.Z / dist);
            double vSrc = Math.Clamp(sourceVel.Dot(dir), -80.0, 80.0);
            double vDst = Math.Clamp(listenerVel.Dot(dir), -80.0, 80.0);
            doppler = Math.Clamp((SpeedOfSoundMps + vDst) / Math.Max(SpeedOfSoundMps + vSrc, 40.0), 0.5, 2.0);
        }

        var g51 = SolveVbapRing(az, new[] { -110.0, -30.0, 0.0, 30.0, 110.0 }, new[] { 4, 0, 2, 1, 5 }, 6);
        var g71 = SolveVbapRing(az, new[] { -135.0, -90.0, -30.0, 0.0, 30.0, 90.0, 135.0 }, new[] { 6, 4, 0, 2, 1, 5, 7 }, 8);
        for (int i = 0; i < 6; i++) g51[i] *= distGain;
        for (int i = 0; i < 8; i++) g71[i] *= distGain;

        return new SpatialSolutionSpec(
            dist, az, el, distGain, WoodworthItd(az), ildL, ildR,
            Math.Cos(panAngle) * distGain * ildL,
            Math.Sin(panAngle) * distGain * ildR,
            doppler, g51, g71);
    }
}

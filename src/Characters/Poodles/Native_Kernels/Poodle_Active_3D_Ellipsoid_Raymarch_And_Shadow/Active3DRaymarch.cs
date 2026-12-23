// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Active3D
{
    public readonly record struct SdfVec3(double X, double Y, double Z);

    public readonly record struct AnatomyAssembly(
        double TorsoRx, double TorsoRy, double TorsoRz,
        double HeadR, double MuzzleLen, double TailAngleRad,
        double PoodleYOffset, double RiderLeanYOffset, double BlendK
    );

    public static class Active3DRaymarchKernel
    {
        public static double SmoothMin(double a, double b, double k)
        {
            double kk = Math.Max(1e-5, k);
            double h = Math.Max(kk - Math.Abs(a - b), 0.0) / kk;
            return Math.Min(a, b) - h * h * kk * 0.25;
        }

        public static double SdEllipsoid(SdfVec3 p, SdfVec3 radii)
        {
            double rx = Math.Max(1e-4, radii.X), ry = Math.Max(1e-4, radii.Y), rz = Math.Max(1e-4, radii.Z);
            double k0 = Math.Sqrt(Math.Pow(p.X / rx, 2) + Math.Pow(p.Y / ry, 2) + Math.Pow(p.Z / rz, 2));
            double k1 = Math.Sqrt(Math.Pow(p.X / (rx * rx), 2) + Math.Pow(p.Y / (ry * ry), 2) + Math.Pow(p.Z / (rz * rz), 2));
            if (k0 < 1e-12) return -Math.Min(rx, Math.Min(ry, rz));
            return k0 * (k0 - 1.0) / Math.Max(1e-12, k1);
        }

        public static double SdAnatomy(SdfVec3 p, in AnatomyAssembly a)
        {
            double dTorso = SdEllipsoid(new(p.X, p.Y - a.PoodleYOffset, p.Z), new(a.TorsoRx, a.TorsoRy, a.TorsoRz));
            double dHead = SdEllipsoid(new(p.X - a.TorsoRx * 0.85, p.Y - (a.PoodleYOffset + a.TorsoRy * 1.15), p.Z), new(a.HeadR, a.HeadR * 1.06, a.HeadR * 0.94));
            double dMuz = SdEllipsoid(new(p.X - (a.TorsoRx * 0.85 + a.HeadR + a.MuzzleLen * 0.45), p.Y - (a.PoodleYOffset + a.TorsoRy * 1.05), p.Z), new(a.MuzzleLen * 0.65, a.HeadR * 0.46, a.HeadR * 0.42));
            double tx = -a.TorsoRx * 0.95 - 0.14 * Math.Cos(a.TailAngleRad);
            double ty = a.PoodleYOffset + a.TorsoRy * 0.45 + 0.14 * Math.Sin(a.TailAngleRad);
            double dTail = SdEllipsoid(new(p.X - tx, p.Y - ty, p.Z), new(0.11, 0.11, 0.11));
            return SmoothMin(SmoothMin(SmoothMin(dTorso, dHead, a.BlendK), dMuz, a.BlendK * 0.6), dTail, a.BlendK * 0.5);
        }
    }
}

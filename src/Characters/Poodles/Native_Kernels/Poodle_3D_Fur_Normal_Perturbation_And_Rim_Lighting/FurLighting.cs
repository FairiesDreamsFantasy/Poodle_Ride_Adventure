// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.Characters.Poodles.Shading
{
    public readonly record struct Vec3(double X, double Y, double Z);

    public readonly record struct FurShaderSpec(
        double CurlFreq,
        double BumpStrength,
        double PrimaryRoughness,
        double SecondaryRoughness,
        double PrimaryShift,
        double SecondaryShift,
        double RimPower,
        double RimGain,
        double DiffuseWrap
    );

    public readonly record struct FurSample(
        double Diffuse,
        double PrimarySpec,
        double SecondarySpec,
        double RimTerm,
        double TotalIntensity,
        Vec3 PerturbedNormal
    );

    public static class FurLightingKernel
    {
        public static FurShaderSpec SpecForPoodle(uint index) => index switch
        {
            1u => new(6.5, 0.22, 0.30, 0.52, -0.06, 0.09, 3.2, 0.34, 0.26),
            2u => new(8.0, 0.18, 0.38, 0.62, -0.08, 0.10, 2.8, 0.30, 0.28),
            3u => new(7.4, 0.16, 0.36, 0.58, -0.07, 0.11, 3.0, 0.32, 0.25),
            _ => new(9.2, 0.26, 0.42, 0.68, -0.08, 0.12, 3.4, 0.38, 0.24)
        };

        private static Vec3 Norm(Vec3 v)
        {
            double m = Math.Sqrt(v.X * v.X + v.Y * v.Y + v.Z * v.Z);
            return m < 1e-12 ? new(0.0, 1.0, 0.0) : new(v.X / m, v.Y / m, v.Z / m);
        }

        private static double Dot(Vec3 a, Vec3 b) => a.X * b.X + a.Y * b.Y + a.Z * b.Z;

        private static double HashLattice(int x, int y, int z)
        {
            uint h = unchecked((uint)x * 374761393u + (uint)y * 668265263u + (uint)z * 2147483647u);
            h = unchecked((h ^ (h >> 13)) * 1274126177u);
            h ^= h >> 16;
            return (h & 0x00FFFFFFu) / (double)0x01000000u;
        }

        private static double Fade(double t) => t * t * t * (t * (t * 6.0 - 15.0) + 10.0);

        private static double ValueNoise3(double x, double y, double z)
        {
            double fx = Math.Floor(x), fy = Math.Floor(y), fz = Math.Floor(z);
            int ix = (int)fx, iy = (int)fy, iz = (int)fz;
            double ux = Fade(x - fx), uy = Fade(y - fy), uz = Fade(z - fz);
            double x00 = HashLattice(ix, iy, iz) + ux * (HashLattice(ix + 1, iy, iz) - HashLattice(ix, iy, iz));
            double x10 = HashLattice(ix, iy + 1, iz) + ux * (HashLattice(ix + 1, iy + 1, iz) - HashLattice(ix, iy + 1, iz));
            double x01 = HashLattice(ix, iy, iz + 1) + ux * (HashLattice(ix + 1, iy, iz + 1) - HashLattice(ix, iy, iz + 1));
            double x11 = HashLattice(ix, iy + 1, iz + 1) + ux * (HashLattice(ix + 1, iy + 1, iz + 1) - HashLattice(ix, iy + 1, iz + 1));
            double y0 = x00 + uy * (x10 - x00);
            double y1 = x01 + uy * (x11 - x01);
            return y0 + uz * (y1 - y0);
        }

        public static double Fbm3(double x, double y, double z, int octaves = 3)
        {
            double sum = 0.0, amp = 0.5, freq = 1.0;
            int n = Math.Clamp(octaves, 1, 6);
            for (int i = 0; i < n; i++)
            {
                sum += amp * (2.0 * ValueNoise3(x * freq, y * freq, z * freq) - 1.0);
                freq *= 2.03;
                amp *= 0.5;
            }
            return sum;
        }

        public static double KajiyaKayLobe(Vec3 shiftedTangent, Vec3 halfVec, double roughness)
        {
            double tdoth = Math.Clamp(Dot(Norm(shiftedTangent), Norm(halfVec)), -1.0, 1.0);
            double sinTh = Math.Sqrt(Math.Max(0.0, 1.0 - tdoth * tdoth));
            double r = Math.Clamp(roughness, 0.05, 1.0);
            return Math.Pow(sinTh, Math.Max(1.0, 2.0 / (r * r) - 2.0));
        }

        public static FurSample Evaluate(in FurShaderSpec spec, Vec3 pos, Vec3 normal, Vec3 tangent, Vec3 viewDir, Vec3 lightDir)
        {
            const double eps = 0.015;
            double f0 = Fbm3(pos.X * spec.CurlFreq, pos.Y * spec.CurlFreq, pos.Z * spec.CurlFreq);
            double gx = (Fbm3((pos.X + eps) * spec.CurlFreq, pos.Y * spec.CurlFreq, pos.Z * spec.CurlFreq) - f0) / eps;
            double gy = (Fbm3(pos.X * spec.CurlFreq, (pos.Y + eps) * spec.CurlFreq, pos.Z * spec.CurlFreq) - f0) / eps;
            double gz = (Fbm3(pos.X * spec.CurlFreq, pos.Y * spec.CurlFreq, (pos.Z + eps) * spec.CurlFreq) - f0) / eps;
            Vec3 bn = Norm(normal);
            Vec3 n = Norm(new(bn.X - spec.BumpStrength * gx, bn.Y - spec.BumpStrength * gy, bn.Z - spec.BumpStrength * gz));
            Vec3 l = Norm(lightDir), v = Norm(viewDir), h = Norm(new(l.X + v.X, l.Y + v.Y, l.Z + v.Z));
            double wrap = Math.Clamp(spec.DiffuseWrap, 0.0, 0.8);
            double diffuse = Math.Max(0.0, (Dot(n, l) + wrap) / (1.0 + wrap));
            Vec3 t1 = new(tangent.X + spec.PrimaryShift * n.X, tangent.Y + spec.PrimaryShift * n.Y, tangent.Z + spec.PrimaryShift * n.Z);
            Vec3 t2 = new(tangent.X + spec.SecondaryShift * n.X, tangent.Y + spec.SecondaryShift * n.Y, tangent.Z + spec.SecondaryShift * n.Z);
            double s1 = 0.28 * KajiyaKayLobe(t1, h, spec.PrimaryRoughness) * Math.Max(0.15, diffuse);
            double s2 = 0.14 * KajiyaKayLobe(t2, h, spec.SecondaryRoughness) * Math.Max(0.15, diffuse);
            double ndotv = Math.Clamp(Dot(n, v), 0.0, 1.0);
            double rim = spec.RimGain * Math.Pow(1.0 - ndotv, spec.RimPower);
            return new(diffuse, s1, s2, rim, diffuse + s1 + s2 + rim, n);
        }
    }
}

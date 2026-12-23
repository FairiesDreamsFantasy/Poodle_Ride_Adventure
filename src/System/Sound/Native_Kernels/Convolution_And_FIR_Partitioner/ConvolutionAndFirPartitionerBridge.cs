// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — FIR Partitioned Convolution & Image-Source IR Bridge (C# 12)

#nullable enable

using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.ConvolutionAndFirPartitioner;

public readonly record struct IsmRoomSpec(double LengthM, double WidthM, double HeightM, double[] WallAbsorption6);

public readonly record struct IsmPoint3(double X, double Y, double Z);

public readonly record struct IsmReflectionTap(double DelaySeconds, double Amplitude, int ReflectionOrder);

public readonly record struct PartitionSchedulePlan(int IrLength, int BlockSize, int PartitionCount, int PaddedFftSize, double EstimatedMacsPerSample);

public static class ConvolutionAndFirBridge
{
    public const double SpeedOfSoundMps = 343.2;

    [DllImport("pra_convolution_and_fir_partitioner", CallingConvention = CallingConvention.Cdecl)]
    public static extern double pra_fir_bessel_i0(double x);

    public static double BesselI0(double x)
    {
        double sum = 1.0, term = 1.0, halfX = 0.5 * x;
        for (int k = 1; k <= 25; k++)
        {
            double r = halfX / k;
            term *= r * r;
            sum += term;
            if (term < 1.0e-12 * sum) break;
        }
        return sum;
    }

    public static double KaiserBeta(double stopbandDb)
    {
        double a = Math.Clamp(stopbandDb, 10.0, 120.0);
        if (a > 50.0) return 0.1102 * (a - 8.7);
        if (a >= 21.0) return 0.5842 * Math.Pow(a - 21.0, 0.4) + 0.07886 * (a - 21.0);
        return 0.0;
    }

    public static float[] DesignKaiserLowpass(int tapCount, double sampleRateHz, double cutoffHz, double stopbandDb = 60.0)
    {
        int n = Math.Clamp(tapCount, 3, 511);
        if ((n & 1) == 0) n--;
        double fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        double fc = Math.Clamp(cutoffHz, 20.0, fs * 0.48) / fs;
        double beta = KaiserBeta(stopbandDb);
        double invI0 = 1.0 / BesselI0(beta);
        double half = 0.5 * (n - 1);

        var h = new float[n];
        double sum = 0.0;
        for (int i = 0; i < n; i++)
        {
            double m = i - half;
            double sinc = Math.Abs(m) < 1.0e-9 ? 2.0 * fc : Math.Sin(2.0 * Math.PI * fc * m) / (Math.PI * m);
            double norm = m / half;
            double arg = 1.0 - norm * norm;
            double win = arg > 0.0 ? BesselI0(beta * Math.Sqrt(arg)) * invI0 : invI0;
            h[i] = (float)(sinc * win);
            sum += h[i];
        }
        if (Math.Abs(sum) > 1.0e-9)
        {
            for (int i = 0; i < n; i++) h[i] = (float)(h[i] / sum);
        }
        return h;
    }

    public static List<IsmReflectionTap> ComputeImageSourceReflections(IsmRoomSpec room, IsmPoint3 src, IsmPoint3 dst, int maxOrder = 2)
    {
        double lx = Math.Clamp(room.LengthM, 2.0, 120.0);
        double ly = Math.Clamp(room.WidthM, 2.0, 120.0);
        double lz = Math.Clamp(room.HeightM, 2.0, 40.0);
        int order = Math.Clamp(maxOrder, 0, 3);
        double Refl(int i) => Math.Sqrt(Math.Clamp(1.0 - Math.Clamp(room.WallAbsorption6[i], 0.01, 0.99), 0.01, 0.99));
        double rx0 = Refl(0), rx1 = Refl(1), ry0 = Refl(2), ry1 = Refl(3), rz0 = Refl(4), rz1 = Refl(5);

        var taps = new List<IsmReflectionTap>();
        for (int nx = -order; nx <= order; nx++)
        for (int ny = -order; ny <= order; ny++)
        for (int nz = -order; nz <= order; nz++)
        {
            int ord = Math.Abs(nx) + Math.Abs(ny) + Math.Abs(nz);
            if (ord > order) continue;
            double ix = (nx & 1) != 0 ? (nx + 1) * lx - src.X : nx * lx + src.X;
            double iy = (ny & 1) != 0 ? (ny + 1) * ly - src.Y : ny * ly + src.Y;
            double iz = (nz & 1) != 0 ? (nz + 1) * lz - src.Z : nz * lz + src.Z;
            double dist = Math.Max(0.25, Math.Sqrt((ix - dst.X) * (ix - dst.X) + (iy - dst.Y) * (iy - dst.Y) + (iz - dst.Z) * (iz - dst.Z)));
            int bx0 = Math.Abs(nx - (nx > 0 ? 1 : 0)) / 2 + (nx < 0 ? 1 : 0);
            int by0 = Math.Abs(ny - (ny > 0 ? 1 : 0)) / 2 + (ny < 0 ? 1 : 0);
            int bz0 = Math.Abs(nz - (nz > 0 ? 1 : 0)) / 2 + (nz < 0 ? 1 : 0);
            double gain = Math.Pow(rx0, bx0) * Math.Pow(rx1, Math.Abs(nx) - bx0)
                        * Math.Pow(ry0, by0) * Math.Pow(ry1, Math.Abs(ny) - by0)
                        * Math.Pow(rz0, bz0) * Math.Pow(rz1, Math.Abs(nz) - bz0) / dist;
            taps.Add(new IsmReflectionTap(dist / SpeedOfSoundMps, Math.Clamp(gain, 0.0, 2.0), ord));
        }
        return taps;
    }

    public static PartitionSchedulePlan PlanPartitioning(int irLength, int blockSize)
    {
        int b = Math.Max(32, blockSize);
        int fftN = 2;
        while (fftN < b * 2) fftN <<= 1;
        int parts = Math.Max(1, (irLength + b - 1) / b);
        double macs = ((2.0 * fftN * Math.Log2(fftN)) + (4.0 * parts * fftN)) / b;
        return new PartitionSchedulePlan(irLength, b, parts, fftN, macs);
    }
}

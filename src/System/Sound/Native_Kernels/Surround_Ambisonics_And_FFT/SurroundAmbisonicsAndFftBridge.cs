// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Surround Ambisonics & Radix-2 FFT Bridge (C# 12)

#nullable enable

using System;
using System.Numerics;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.SurroundAmbisonicsAndFft;

public enum SpectralWindowType { Rectangular = 0, Hann = 1, Hamming = 2, BlackmanHarris = 3, FlatTop = 4 }

public readonly record struct FoaBFormatFrame(double W, double Y, double Z, double X);

public readonly record struct SpectralFeatureSummary(
    double CentroidHz,
    double SpreadHz,
    double Flatness,
    double Rolloff85Hz,
    double Flux,
    double TotalEnergy);

public static class SurroundAmbisonicsAndFftBridge
{
    [DllImport("pra_surround_ambisonics_and_fft", CallingConvention = CallingConvention.Cdecl)]
    public static extern int pra_fft_is_power_of_two(nuint n);

    public static double WindowCoeff(SpectralWindowType kind, int index, int length)
    {
        if (length <= 1 || index < 0 || index >= length) return 1.0;
        double phase = 2.0 * Math.PI * index / (length - 1);
        return kind switch
        {
            SpectralWindowType.Hann => 0.5 - 0.5 * Math.Cos(phase),
            SpectralWindowType.Hamming => 0.54 - 0.46 * Math.Cos(phase),
            SpectralWindowType.BlackmanHarris => 0.35875 - 0.48829 * Math.Cos(phase) + 0.14128 * Math.Cos(2 * phase) - 0.01168 * Math.Cos(3 * phase),
            SpectralWindowType.FlatTop => 0.21557895 - 0.41663158 * Math.Cos(phase) + 0.277263158 * Math.Cos(2 * phase) - 0.083578947 * Math.Cos(3 * phase) + 0.006947368 * Math.Cos(4 * phase),
            _ => 1.0
        };
    }

    public static void TransformRadix2(Span<Complex> buf, bool inverse = false)
    {
        int n = buf.Length;
        if (n < 2 || (n & (n - 1)) != 0) throw new ArgumentException("FFT size must be a power of two >= 2.");

        int j = 0;
        for (int i = 1; i < n; i++)
        {
            int bit = n >> 1;
            while ((j & bit) != 0) { j ^= bit; bit >>= 1; }
            j ^= bit;
            if (i < j) (buf[i], buf[j]) = (buf[j], buf[i]);
        }

        double sign = inverse ? 1.0 : -1.0;
        for (int len = 2; len <= n; len <<= 1)
        {
            double ang = sign * (2.0 * Math.PI / len);
            var wlen = new Complex(Math.Cos(ang), Math.Sin(ang));
            int half = len >> 1;
            for (int i = 0; i < n; i += len)
            {
                var w = Complex.One;
                for (int k = 0; k < half; k++)
                {
                    var u = buf[i + k];
                    var v = buf[i + k + half] * w;
                    buf[i + k] = u + v;
                    buf[i + k + half] = u - v;
                    w *= wlen;
                }
            }
        }

        if (inverse)
        {
            double invN = 1.0 / n;
            for (int i = 0; i < n; i++) buf[i] *= invN;
        }
    }

    public static FoaBFormatFrame EncodeFoa(double mono, double azimuthRad, double elevationRad)
    {
        double s = double.IsFinite(mono) ? mono : 0.0;
        double el = Math.Clamp(elevationRad, -Math.PI * 0.5, Math.PI * 0.5);
        double cosEl = Math.Cos(el);
        return new FoaBFormatFrame(s, s * Math.Sin(azimuthRad) * cosEl, s * Math.Sin(el), s * Math.Cos(azimuthRad) * cosEl);
    }

    public static FoaBFormatFrame RotateFoa(FoaBFormatFrame f, double yawRad, double pitchRad, double rollRad)
    {
        double cy = Math.Cos(yawRad), sy = Math.Sin(yawRad);
        double cp = Math.Cos(pitchRad), sp = Math.Sin(pitchRad);
        double cr = Math.Cos(rollRad), sr = Math.Sin(rollRad);

        double x1 = f.X;
        double y1 = f.Y * cr - f.Z * sr;
        double z1 = f.Y * sr + f.Z * cr;

        double x2 = x1 * cp + z1 * sp;
        double y2 = y1;
        double z2 = -x1 * sp + z1 * cp;

        return new FoaBFormatFrame(f.W, x2 * sy + y2 * cy, z2, x2 * cy - y2 * sy);
    }

    public static double[] DecodeFoaRing(FoaBFormatFrame frame, ReadOnlySpan<double> speakerAzimuthsRad, double maxReWeight = 0.70710678)
    {
        var output = new double[speakerAzimuthsRad.Length];
        if (speakerAzimuthsRad.Length == 0) return output;
        double norm = 1.0 / speakerAzimuthsRad.Length;
        double wRe = Math.Clamp(maxReWeight, 0.2, 1.0);
        for (int i = 0; i < speakerAzimuthsRad.Length; i++)
        {
            double az = speakerAzimuthsRad[i];
            double dot = frame.X * Math.Cos(az) + frame.Y * Math.Sin(az);
            output[i] = Math.Clamp(norm * (frame.W + 2.0 * wRe * dot), -2.0, 2.0);
        }
        return output;
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Biquad EQ & Dynamics Bridge (C# 12)
// RBJ biquad filter synthesis, 10-band ISO octave cascade, soft-knee compressor,
// ITU-R BS.1770-4 K-weighted LUFS meter, and finite CoreAudio sanitizer.

#nullable enable

using System;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.BiquadEqAndDynamics;

public enum BiquadFilterType
{
    Lowpass = 0,
    Highpass = 1,
    BandpassSkirt = 2,
    BandpassPeak = 3,
    Notch = 4,
    Allpass = 5,
    Peaking = 6,
    LowShelf = 7,
    HighShelf = 8
}

public readonly record struct BiquadCoeffs(double B0, double B1, double B2, double A1, double A2);

public readonly record struct BodePoint(double FreqHz, double MagnitudeLinear, double MagnitudeDb, double PhaseRad);

public sealed class BiquadFilter
{
    public BiquadCoeffs Coeffs { get; set; }
    private double _z1;
    private double _z2;

    public BiquadFilter(BiquadCoeffs coeffs) => Coeffs = coeffs;

    public void Reset()
    {
        _z1 = 0.0;
        _z2 = 0.0;
    }

    public double ProcessSample(double input)
    {
        double x = double.IsFinite(input) ? input : 0.0;
        double y = Coeffs.B0 * x + _z1;
        double z1 = Coeffs.B1 * x - Coeffs.A1 * y + _z2;
        double z2 = Coeffs.B2 * x - Coeffs.A2 * y;
        if (!double.IsFinite(y) || Math.Abs(y) < 1.0e-24) y = 0.0;
        if (!double.IsFinite(z1) || Math.Abs(z1) < 1.0e-24) z1 = 0.0;
        if (!double.IsFinite(z2) || Math.Abs(z2) < 1.0e-24) z2 = 0.0;
        _z1 = z1;
        _z2 = z2;
        return y;
    }

    public static BiquadCoeffs Design(BiquadFilterType type, double sampleRateHz, double freqHz, double qOrSlope, double gainDb)
    {
        double fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        double f0 = Math.Clamp(freqHz, 10.0, fs * 0.485);
        double q = Math.Clamp(qOrSlope, 0.1, 40.0);
        double gdb = Math.Clamp(gainDb, -36.0, 36.0);

        double w0 = 2.0 * Math.PI * f0 / fs;
        double cosw = Math.Cos(w0);
        double sinw = Math.Sin(w0);
        double alpha = sinw / (2.0 * q);
        double a = Math.Pow(10.0, gdb / 40.0);

        double b0 = 1, b1 = 0, b2 = 0, a0 = 1, a1 = 0, a2 = 0;
        switch (type)
        {
            case BiquadFilterType.Lowpass:
                b0 = (1 - cosw) * 0.5; b1 = 1 - cosw; b2 = b0;
                a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
                break;
            case BiquadFilterType.Highpass:
                b0 = (1 + cosw) * 0.5; b1 = -(1 + cosw); b2 = b0;
                a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
                break;
            case BiquadFilterType.BandpassSkirt:
                b0 = sinw * 0.5; b1 = 0; b2 = -b0;
                a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
                break;
            case BiquadFilterType.BandpassPeak:
                b0 = alpha; b1 = 0; b2 = -alpha;
                a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
                break;
            case BiquadFilterType.Notch:
                b0 = 1; b1 = -2 * cosw; b2 = 1;
                a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
                break;
            case BiquadFilterType.Allpass:
                b0 = 1 - alpha; b1 = -2 * cosw; b2 = 1 + alpha;
                a0 = 1 + alpha; a1 = -2 * cosw; a2 = 1 - alpha;
                break;
            case BiquadFilterType.Peaking:
                b0 = 1 + alpha * a; b1 = -2 * cosw; b2 = 1 - alpha * a;
                a0 = 1 + alpha / a; a1 = -2 * cosw; a2 = 1 - alpha / a;
                break;
            case BiquadFilterType.LowShelf:
            {
                double s = Math.Clamp(qOrSlope, 0.1, 4.0);
                double beta = sinw * 0.5 * Math.Sqrt((a + 1.0 / a) * (1.0 / s - 1.0) + 2.0);
                double k = 2.0 * Math.Sqrt(a) * beta;
                b0 = a * ((a + 1) - (a - 1) * cosw + k);
                b1 = 2 * a * ((a - 1) - (a + 1) * cosw);
                b2 = a * ((a + 1) - (a - 1) * cosw - k);
                a0 = (a + 1) + (a - 1) * cosw + k;
                a1 = -2 * ((a - 1) + (a + 1) * cosw);
                a2 = (a + 1) + (a - 1) * cosw - k;
                break;
            }
            case BiquadFilterType.HighShelf:
            {
                double s = Math.Clamp(qOrSlope, 0.1, 4.0);
                double beta = sinw * 0.5 * Math.Sqrt((a + 1.0 / a) * (1.0 / s - 1.0) + 2.0);
                double k = 2.0 * Math.Sqrt(a) * beta;
                b0 = a * ((a + 1) + (a - 1) * cosw + k);
                b1 = -2 * a * ((a - 1) + (a + 1) * cosw);
                b2 = a * ((a + 1) + (a - 1) * cosw - k);
                a0 = (a + 1) - (a - 1) * cosw + k;
                a1 = 2 * ((a - 1) - (a + 1) * cosw);
                a2 = (a + 1) - (a - 1) * cosw - k;
                break;
            }
        }

        if (Math.Abs(a0) < 1.0e-12 || !double.IsFinite(a0)) return new BiquadCoeffs(1, 0, 0, 0, 0);
        return new BiquadCoeffs(b0 / a0, b1 / a0, b2 / a0, a1 / a0, a2 / a0);
    }

    public static BodePoint EvaluateBode(BiquadCoeffs c, double sampleRateHz, double freqHz)
    {
        double fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        double f = Math.Clamp(freqHz, 1.0, fs * 0.499);
        double w = 2.0 * Math.PI * f / fs;
        double cos1 = Math.Cos(w), sin1 = Math.Sin(w);
        double cos2 = Math.Cos(2.0 * w), sin2 = Math.Sin(2.0 * w);

        double nRe = c.B0 + c.B1 * cos1 + c.B2 * cos2;
        double nIm = -(c.B1 * sin1 + c.B2 * sin2);
        double dRe = 1.0 + c.A1 * cos1 + c.A2 * cos2;
        double dIm = -(c.A1 * sin1 + c.A2 * sin2);
        double dSq = Math.Max(dRe * dRe + dIm * dIm, 1.0e-18);

        double hRe = (nRe * dRe + nIm * dIm) / dSq;
        double hIm = (nIm * dRe - nRe * dIm) / dSq;
        double mag = Math.Sqrt(hRe * hRe + hIm * hIm);
        double db = mag <= 1.0e-7 ? -140.0 : 20.0 * Math.Log10(mag);
        return new BodePoint(f, mag, db, Math.Atan2(hIm, hRe));
    }
}

public sealed class SoftKneeDynamicsCompressor
{
    private readonly double _attackCoeff;
    private readonly double _releaseCoeff;
    public double ThresholdDb { get; }
    public double Ratio { get; }
    public double KneeWidthDb { get; }
    public double MakeupGainLinear { get; }
    public double CeilingLinear { get; }
    public double EnvelopeDb { get; private set; } = -120.0;
    public double LastGainReductionDb { get; private set; }

    [DllImport("pra_biquad_eq_and_dynamics", CallingConvention = CallingConvention.Cdecl)]
    public static extern double pra_eq_db_to_linear(double db);

    public SoftKneeDynamicsCompressor(
        double sampleRateHz,
        double thresholdDb = -14.0,
        double ratio = 3.5,
        double kneeWidthDb = 6.0,
        double attackMs = 5.0,
        double releaseMs = 90.0,
        double makeupGainDb = 0.0,
        double ceilingDb = -0.3)
    {
        double fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        ThresholdDb = Math.Clamp(thresholdDb, -60.0, 0.0);
        Ratio = Math.Clamp(ratio, 1.0, 100.0);
        KneeWidthDb = Math.Clamp(kneeWidthDb, 0.0, 24.0);
        _attackCoeff = Math.Exp(-1.0 / (Math.Clamp(attackMs, 0.1, 500.0) * 0.001 * fs));
        _releaseCoeff = Math.Exp(-1.0 / (Math.Clamp(releaseMs, 5.0, 4000.0) * 0.001 * fs));
        MakeupGainLinear = Math.Pow(10.0, Math.Clamp(makeupGainDb, -24.0, 24.0) / 20.0);
        CeilingLinear = Math.Pow(10.0, Math.Clamp(ceilingDb, -12.0, 0.0) / 20.0);
    }

    public double ComputeGainReductionDb(double inputDb)
    {
        double over = inputDb - ThresholdDb;
        if (KneeWidthDb <= 0.001) return over <= 0.0 ? 0.0 : over * (1.0 - 1.0 / Ratio);
        double half = 0.5 * KneeWidthDb;
        if (over <= -half) return 0.0;
        if (over >= half) return over * (1.0 - 1.0 / Ratio);
        double x = over + half;
        return ((1.0 - 1.0 / Ratio) * x * x) / (2.0 * KneeWidthDb);
    }

    public void ProcessStereo(Span<float> left, Span<float> right)
    {
        int frames = Math.Min(left.Length, right.Length);
        for (int i = 0; i < frames; i++)
        {
            double l = float.IsFinite(left[i]) ? left[i] : 0.0;
            double r = float.IsFinite(right[i]) ? right[i] : 0.0;
            double peak = Math.Max(Math.Abs(l), Math.Abs(r));
            double levelDb = peak <= 1.0e-7 ? -140.0 : 20.0 * Math.Log10(peak);
            EnvelopeDb = levelDb > EnvelopeDb
                ? _attackCoeff * EnvelopeDb + (1.0 - _attackCoeff) * levelDb
                : _releaseCoeff * EnvelopeDb + (1.0 - _releaseCoeff) * levelDb;
            LastGainReductionDb = ComputeGainReductionDb(EnvelopeDb);
            double gain = Math.Pow(10.0, -LastGainReductionDb / 20.0) * MakeupGainLinear;
            left[i] = (float)Math.Clamp(l * gain, -CeilingLinear, CeilingLinear);
            right[i] = (float)Math.Clamp(r * gain, -CeilingLinear, CeilingLinear);
        }
    }
}

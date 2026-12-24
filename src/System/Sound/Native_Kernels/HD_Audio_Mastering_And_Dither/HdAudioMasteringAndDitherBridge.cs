// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — HD Audio Mastering, True-Peak & Dither Bridge (C# 12)

#nullable enable

using System;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.HdAudioMasteringAndDither;

public sealed class TpdfNoiseShapedDither
{
    private uint _rng;
    private double _err1;
    private double _err2;

    [DllImport("pra_hd_audio_mastering_and_dither", CallingConvention = CallingConvention.Cdecl)]
    public static extern double pra_true_peak_max_dbtp(IntPtr meter);

    public TpdfNoiseShapedDither(uint seed = 0x243F6A88u) => _rng = seed == 0 ? 0x243F6A88u : seed;

    private double NextTpdf()
    {
        double u1 = (NextU32() >> 8) * (1.0 / 16777216.0);
        double u2 = (NextU32() >> 8) * (1.0 / 16777216.0);
        return u1 - u2;
    }

    private uint NextU32()
    {
        uint x = _rng;
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        _rng = x;
        return x;
    }

    public int Quantize(double sample, int bits = 16, bool noiseShaping = true)
    {
        double s = double.IsFinite(sample) ? Math.Clamp(sample, -1.0, 1.0) : 0.0;
        int maxInt = bits == 24 ? 8388607 : 32767;
        int minInt = -maxInt - 1;
        double scaled = s * maxInt + (noiseShaping ? (1.60 * _err1 - 0.65 * _err2) : 0.0);
        double rounded = Math.Floor(scaled + NextTpdf() + 0.5);
        double qErr = scaled - rounded;
        if (!double.IsFinite(qErr) || Math.Abs(qErr) > 4.0) qErr = 0.0;
        _err2 = _err1;
        _err1 = qErr;
        return (int)Math.Clamp(rounded, minInt, maxInt);
    }
}

public sealed class TruePeak4xMeter
{
    private readonly double[] _h = new double[4];
    public double MaxTruePeakLinear { get; private set; }
    public double MaxTruePeakDbtp => MaxTruePeakLinear <= 1.0e-7 ? -140.0 : 20.0 * Math.Log10(MaxTruePeakLinear);

    public double Tick(double sample)
    {
        double x = double.IsFinite(sample) ? sample : 0.0;
        _h[0] = _h[1]; _h[1] = _h[2]; _h[2] = _h[3]; _h[3] = x;
        double xm1 = _h[0], x0 = _h[1], x1 = _h[2], x2 = _h[3];
        double c1 = 0.5 * (x1 - xm1);
        double c2 = xm1 - 2.5 * x0 + 2.0 * x1 - 0.5 * x2;
        double c3 = 0.5 * (x2 - xm1) + 1.5 * (x0 - x1);
        double peak = Math.Abs(x0);
        for (int s = 1; s <= 3; s++)
        {
            double t = 0.25 * s;
            peak = Math.Max(peak, Math.Abs(((c3 * t + c2) * t + c1) * t + x0));
        }
        if (peak > MaxTruePeakLinear) MaxTruePeakLinear = peak;
        return peak;
    }
}

public sealed class MidSideBassMonoImager
{
    private const double InvSqrt2 = 0.7071067811865476;
    private readonly double _hpA;
    private double _x1, _y1;
    public double StereoWidth { get; set; }

    public MidSideBassMonoImager(double sampleRateHz = 48000.0, double stereoWidth = 1.0, double bassMonoHz = 110.0)
    {
        double fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        double fc = Math.Clamp(bassMonoHz, 20.0, 400.0);
        double rc = 1.0 / (2.0 * Math.PI * fc);
        _hpA = rc / (rc + 1.0 / fs);
        StereoWidth = Math.Clamp(stereoWidth, 0.0, 2.0);
    }

    public void ProcessStereo(Span<float> left, Span<float> right)
    {
        int n = Math.Min(left.Length, right.Length);
        for (int i = 0; i < n; i++)
        {
            double l = float.IsFinite(left[i]) ? left[i] : 0.0;
            double r = float.IsFinite(right[i]) ? right[i] : 0.0;
            double mid = (l + r) * InvSqrt2;
            double sideRaw = (l - r) * InvSqrt2;
            double sideHp = _hpA * (_y1 + sideRaw - _x1);
            if (Math.Abs(sideHp) < 1.0e-24) sideHp = 0.0;
            _x1 = sideRaw;
            _y1 = sideHp;
            double side = sideHp * StereoWidth;
            left[i] = (float)Math.Clamp((mid + side) * InvSqrt2, -1.5, 1.5);
            right[i] = (float)Math.Clamp((mid - side) * InvSqrt2, -1.5, 1.5);
        }
    }
}

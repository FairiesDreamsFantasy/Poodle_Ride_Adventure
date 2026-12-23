// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Acoustic Modulation, Chorus & Hilbert Shifter Bridge (C# 12)

#nullable enable

using System;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.AcousticModulationAndChorus;

public struct FirstOrderAllpass
{
    public double A;
    private double _x1;
    private double _y1;

    public double Tick(double x)
    {
        double y = A * x + _x1 - A * _y1;
        if (!double.IsFinite(y) || Math.Abs(y) < 1.0e-24) y = 0.0;
        _x1 = x;
        _y1 = y;
        return y;
    }
}

public sealed class Phaser6Stage
{
    private readonly double _fs;
    private readonly FirstOrderAllpass[] _stages = new FirstOrderAllpass[6];
    private double _phase;
    private double _lastOut;
    public double LfoRateHz { get; set; }
    public double MinHz { get; set; }
    public double MaxHz { get; set; }
    public double Feedback { get; set; }
    public double WetMix { get; set; }

    [DllImport("pra_acoustic_modulation_and_chorus", CallingConvention = CallingConvention.Cdecl)]
    public static extern double pra_phaser6_tick(IntPtr state, double input);

    public Phaser6Stage(double sampleRateHz = 48000.0, double lfoRateHz = 0.35, double minHz = 320.0, double maxHz = 2600.0, double feedback = 0.45, double wetMix = 0.5)
    {
        _fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        LfoRateHz = Math.Clamp(lfoRateHz, 0.05, 10.0);
        MinHz = Math.Clamp(minHz, 80.0, 4000.0);
        MaxHz = Math.Clamp(maxHz, MinHz + 50.0, _fs * 0.40);
        Feedback = Math.Clamp(feedback, -0.82, 0.82);
        WetMix = Math.Clamp(wetMix, 0.0, 1.0);
    }

    public double Tick(double input)
    {
        double x = double.IsFinite(input) ? input : 0.0;
        double lfo = 0.5 * (1.0 + Math.Sin(_phase));
        double fc = MinHz * Math.Pow(MaxHz / MinHz, lfo);
        double t = Math.Tan(Math.PI * fc / _fs);
        double a = Math.Clamp((1.0 - t) / (1.0 + t), -0.995, 0.995);
        double sig = Math.Clamp(x + Feedback * _lastOut, -2.0, 2.0);
        for (int i = 0; i < _stages.Length; i++)
        {
            _stages[i].A = a;
            sig = _stages[i].Tick(sig);
        }
        _lastOut = sig;
        _phase = (_phase + 2.0 * Math.PI * LfoRateHz / _fs) % (2.0 * Math.PI);
        return Math.Clamp(x * (1.0 - 0.5 * WetMix) + sig * (0.5 * WetMix), -1.5, 1.5);
    }
}

public sealed class HilbertFrequencyShifter
{
    private static readonly double[] PolesI = { 0.6923878, 0.9360654322959, 0.9882295226860, 0.9987488452737 };
    private static readonly double[] PolesQ = { 0.4021921162426, 0.8561710882420, 0.9722909545651, 0.9952884791278 };
    private readonly double _fs;
    private readonly FirstOrderAllpass[] _i = new FirstOrderAllpass[4];
    private readonly FirstOrderAllpass[] _q = new FirstOrderAllpass[4];
    private double _delayI;
    private double _phase;
    public double ShiftHz { get; set; }

    public HilbertFrequencyShifter(double sampleRateHz = 48000.0, double shiftHz = 0.0)
    {
        _fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        ShiftHz = Math.Clamp(shiftHz, -2000.0, 2000.0);
        for (int k = 0; k < 4; k++)
        {
            _i[k].A = PolesI[k];
            _q[k].A = PolesQ[k];
        }
    }

    public double Tick(double input)
    {
        double x = double.IsFinite(input) ? input : 0.0;
        double si = x, sq = x;
        for (int k = 0; k < 4; k++)
        {
            si = _i[k].Tick(si);
            sq = _q[k].Tick(sq);
        }
        double alignedI = _delayI;
        _delayI = si;
        double y = alignedI * Math.Cos(_phase) - sq * Math.Sin(_phase);
        _phase += 2.0 * Math.PI * ShiftHz / _fs;
        if (_phase >= 2.0 * Math.PI) _phase -= 2.0 * Math.PI;
        if (_phase < 0.0) _phase += 2.0 * Math.PI;
        return Math.Clamp(y, -1.5, 1.5);
    }
}

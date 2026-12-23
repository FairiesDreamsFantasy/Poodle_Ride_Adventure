// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — FM & Subtractive Synthesizer Bridge (C# 12)

#nullable enable

using System;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.FmAndSubtractiveSynth;

public enum OscillatorWave { Sine = 0, Saw = 1, Square = 2, Triangle = 3 }

public enum AdsrStage { Idle = 0, Attack = 1, Decay = 2, Sustain = 3, Release = 4 }

public enum SvfMode { Lowpass = 0, Highpass = 1, Bandpass = 2, Notch = 3 }

public readonly record struct AdsrParams(double AttackS, double DecayS, double SustainLevel, double ReleaseS);

public sealed class ExponentialAdsr
{
    private readonly double _fs;
    private readonly AdsrParams _p;
    public AdsrStage Stage { get; private set; } = AdsrStage.Idle;
    public double Level { get; private set; }

    public ExponentialAdsr(double sampleRateHz, AdsrParams p)
    {
        _fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        _p = new(
            Math.Clamp(p.AttackS, 0.001, 10.0),
            Math.Clamp(p.DecayS, 0.002, 10.0),
            Math.Clamp(p.SustainLevel, 0.0, 1.0),
            Math.Clamp(p.ReleaseS, 0.003, 12.0));
    }

    public void GateOn() => Stage = AdsrStage.Attack;
    public void GateOff() { if (Stage != AdsrStage.Idle) Stage = AdsrStage.Release; }

    public double Tick()
    {
        switch (Stage)
        {
            case AdsrStage.Idle:
                Level = 0.0;
                return 0.0;
            case AdsrStage.Attack:
                Level += 1.0 / (_p.AttackS * _fs);
                if (Level >= 1.0) { Level = 1.0; Stage = AdsrStage.Decay; }
                return Level;
            case AdsrStage.Decay:
                Level = _p.SustainLevel + (Level - _p.SustainLevel) * Math.Exp(-4.60517 / (_p.DecayS * _fs));
                if (Math.Abs(Level - _p.SustainLevel) < 1.0e-4) { Level = _p.SustainLevel; Stage = AdsrStage.Sustain; }
                return Level;
            case AdsrStage.Sustain:
                Level = _p.SustainLevel;
                return Level;
            case AdsrStage.Release:
                Level *= Math.Exp(-6.90775 / (_p.ReleaseS * _fs));
                if (Level < 1.0e-4) { Level = 0.0; Stage = AdsrStage.Idle; }
                return Level;
            default:
                return 0.0;
        }
    }
}

public sealed class PolyBlepOscillator
{
    public OscillatorWave Wave { get; set; }
    public double FrequencyHz { get; set; }
    public double PulseWidth { get; set; } = 0.5;
    private double _phase;
    private double _triIntegrator;

    [DllImport("pra_fm_and_subtractive_synth", CallingConvention = CallingConvention.Cdecl)]
    public static extern double pra_synth_midi_to_hz(double midiNote);

    public PolyBlepOscillator(OscillatorWave wave, double freqHz)
    {
        Wave = wave;
        FrequencyHz = Math.Clamp(freqHz, 8.0, 20000.0);
    }

    public static double PolyBlep(double t, double dt)
    {
        if (dt <= 0.0) return 0.0;
        if (t < dt) { double x = t / dt; return x + x - x * x - 1.0; }
        if (t > 1.0 - dt) { double x = (t - 1.0) / dt; return x * x + x + x + 1.0; }
        return 0.0;
    }

    public double Tick(double sampleRateHz)
    {
        double fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        double dt = Math.Clamp(FrequencyHz / fs, 1.0e-6, 0.45);
        double t = _phase;
        double y = Wave switch
        {
            OscillatorWave.Sine => Math.Sin(2.0 * Math.PI * t),
            OscillatorWave.Saw => (2.0 * t - 1.0) - PolyBlep(t, dt),
            OscillatorWave.Square => ComputeSquare(t, dt),
            OscillatorWave.Triangle => ComputeTriangle(t, dt),
            _ => 0.0
        };
        _phase += dt;
        if (_phase >= 1.0) _phase -= 1.0;
        return double.IsFinite(y) ? y : 0.0;
    }

    private double ComputeSquare(double t, double dt)
    {
        double pw = Math.Clamp(PulseWidth, 0.05, 0.95);
        double s = t < pw ? 1.0 : -1.0;
        s += PolyBlep(t, dt);
        s -= PolyBlep((t + 1.0 - pw) % 1.0, dt);
        return s;
    }

    private double ComputeTriangle(double t, double dt)
    {
        double sq = (t < 0.5 ? 1.0 : -1.0) + PolyBlep(t, dt) - PolyBlep((t + 0.5) % 1.0, dt);
        _triIntegrator = (4.0 * dt * sq) + (1.0 - 4.0 * dt) * _triIntegrator;
        return Math.Clamp(_triIntegrator, -1.0, 1.0);
    }
}

public sealed class ZdfStateVariableFilter
{
    private double _g, _k, _a1, _a2, _a3, _ic1, _ic2;

    public void Configure(double sampleRateHz, double cutoffHz, double q)
    {
        double fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        double fc = Math.Clamp(cutoffHz, 18.0, fs * 0.44);
        _g = Math.Tan(Math.PI * fc / fs);
        _k = 1.0 / Math.Clamp(q, 0.35, 24.0);
        _a1 = 1.0 / (1.0 + _g * (_g + _k));
        _a2 = _g * _a1;
        _a3 = _g * _a2;
    }

    public double Tick(double input, SvfMode mode)
    {
        double v0 = double.IsFinite(input) ? input : 0.0;
        double v3 = v0 - _ic2;
        double v1 = _a1 * _ic1 + _a2 * v3;
        double v2 = _ic2 + _a2 * _ic1 + _a3 * v3;
        _ic1 = 2.0 * v1 - _ic1;
        _ic2 = 2.0 * v2 - _ic2;
        if (Math.Abs(_ic1) < 1.0e-24) _ic1 = 0.0;
        if (Math.Abs(_ic2) < 1.0e-24) _ic2 = 0.0;
        return mode switch
        {
            SvfMode.Highpass => v0 - _k * v1 - v2,
            SvfMode.Bandpass => v1,
            SvfMode.Notch => v0 - _k * v1,
            _ => v2
        };
    }
}

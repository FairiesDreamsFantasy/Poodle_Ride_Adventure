// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Acoustic Waveguide & 2D FDTD Modal Bridge (C# 12)

#nullable enable

using System;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.AcousticWaveguideAndModal;

public sealed class WaveguideStringSynth
{
    private const int MaxDelay = 4096;
    private const int Mask = MaxDelay - 1;
    private readonly float[] _delayBuf = new float[MaxDelay];
    private readonly double _fs;
    private double _damping;
    private double _brightness;
    private double _allpassCoeff;
    private double _apX1, _apY1, _lpState;
    private int _delayInt;
    private int _writeIdx;

    [DllImport("pra_acoustic_waveguide_and_modal", CallingConvention = CallingConvention.Cdecl)]
    public static extern int pra_fdtd_is_cfl_stable(double courantLambda);

    public WaveguideStringSynth(double sampleRateHz, double freqHz, double damping = 0.996, double brightness = 0.65)
    {
        _fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        double f = Math.Clamp(freqHz, 27.5, _fs * 0.25);
        _damping = Math.Clamp(damping, 0.90, 0.9995);
        _brightness = Math.Clamp(brightness, 0.05, 0.98);
        double total = Math.Clamp((_fs / f) - 0.5, 2.0, MaxDelay - 4);
        _delayInt = (int)Math.Floor(total);
        double frac = total - _delayInt;
        if (frac < 0.15 && _delayInt > 2) { _delayInt--; frac += 1.0; }
        _allpassCoeff = Math.Clamp((1.0 - frac) / (1.0 + frac), -0.95, 0.95);
    }

    public void Pluck(double amplitude, double pickPosition, uint seed = 0x2026BEEFu)
    {
        double amp = Math.Clamp(amplitude, 0.01, 1.0);
        double pick = Math.Clamp(pickPosition, 0.08, 0.92);
        int pickDelay = Math.Clamp((int)(pick * _delayInt), 1, Math.Max(1, _delayInt - 1));
        uint rng = seed == 0 ? 0x2026BEEFu : seed;
        var raw = new double[_delayInt];
        double mean = 0;
        for (int i = 0; i < _delayInt; i++)
        {
            rng = rng * 1664525u + 1013904223u;
            raw[i] = (((rng >> 8) / 8388608.0) - 1.0) * amp;
            mean += raw[i];
        }
        mean /= Math.Max(1, _delayInt);
        for (int i = 0; i < _delayInt; i++)
        {
            double v = raw[i] - mean;
            if (i >= pickDelay) v -= 0.72 * (raw[i - pickDelay] - mean);
            _delayBuf[(_writeIdx + i) & Mask] = (float)Math.Clamp(v, -1.0, 1.0);
        }
        _apX1 = _apY1 = _lpState = 0.0;
    }

    public double Tick()
    {
        double delayed = _delayBuf[(_writeIdx - _delayInt) & Mask];
        double lp = _damping * (_brightness * delayed + (1.0 - _brightness) * _lpState);
        _lpState = delayed;
        double y = _allpassCoeff * lp + _apX1 - _allpassCoeff * _apY1;
        if (!double.IsFinite(y) || Math.Abs(y) < 1.0e-24) y = 0.0;
        _apX1 = lp;
        _apY1 = y;
        _delayBuf[_writeIdx] = (float)Math.Clamp(y, -1.5, 1.5);
        _writeIdx = (_writeIdx + 1) & Mask;
        return y;
    }
}

public sealed class FdtdMembraneSolver
{
    public const int GridDim = 16;
    private readonly double _lambda;
    private readonly double _sigma;
    private double[] _curr = new double[GridDim * GridDim];
    private double[] _prev = new double[GridDim * GridDim];
    private double[] _next = new double[GridDim * GridDim];

    public bool IsCflStable => _lambda > 0.0 && _lambda <= 0.7071067811865476;

    public FdtdMembraneSolver(double sampleRateHz, double waveSpeedMps, double gridSpacingM, double dampingSigma)
    {
        double fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        double c = Math.Clamp(waveSpeedMps, 10.0, 1500.0);
        double dx = Math.Clamp(gridSpacingM, 0.005, 1.0);
        _lambda = Math.Clamp((c / fs) / dx, 0.02, 0.68);
        _sigma = Math.Clamp(dampingSigma, 0.0001, 0.25);
    }

    public void Strike(int gx, int gy, double amplitude, double radiusCells)
    {
        double amp = Math.Clamp(amplitude, -1.0, 1.0);
        double rad = Math.Clamp(radiusCells, 0.75, 6.0);
        double inv = 1.0 / (2.0 * rad * rad);
        for (int y = 1; y < GridDim - 1; y++)
        {
            for (int x = 1; x < GridDim - 1; x++)
            {
                double dx = x - gx, dy = y - gy;
                int idx = y * GridDim + x;
                _curr[idx] = Math.Clamp(_curr[idx] + amp * Math.Exp(-(dx * dx + dy * dy) * inv), -1.5, 1.5);
            }
        }
    }

    public double StepAndSample(int listenX, int listenY)
    {
        double lam2 = _lambda * _lambda;
        double invDen = 1.0 / (1.0 + _sigma);
        for (int y = 1; y < GridDim - 1; y++)
        {
            for (int x = 1; x < GridDim - 1; x++)
            {
                int i = y * GridDim + x;
                double lap = _curr[i - 1] + _curr[i + 1] + _curr[i - GridDim] + _curr[i + GridDim] - 4.0 * _curr[i];
                double u = invDen * (2.0 * _curr[i] - (1.0 - _sigma) * _prev[i] + lam2 * lap);
                if (!double.IsFinite(u) || Math.Abs(u) < 1.0e-24) u = 0.0;
                _next[i] = Math.Clamp(u, -2.0, 2.0);
            }
        }
        (_prev, _curr, _next) = (_curr, _next, _prev);
        int lx = Math.Clamp(listenX, 0, GridDim - 1);
        int ly = Math.Clamp(listenY, 0, GridDim - 1);
        return _curr[ly * GridDim + lx];
    }

    public static double KellyLochbaumReflection(double areaLeft, double areaRight)
    {
        double a1 = Math.Clamp(areaLeft, 1.0e-6, 100.0);
        double a2 = Math.Clamp(areaRight, 1.0e-6, 100.0);
        return Math.Clamp((a1 - a2) / (a1 + a2), -0.995, 0.995);
    }
}

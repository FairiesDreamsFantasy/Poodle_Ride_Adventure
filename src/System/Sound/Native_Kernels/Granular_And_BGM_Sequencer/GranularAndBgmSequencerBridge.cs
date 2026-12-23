// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Granular Texture & Musical BGM Sequencer Bridge (C# 12)

#nullable enable

using System;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Sound.NativeKernels.GranularAndBgmSequencer;

public enum MusicScaleMode { Major = 0, NaturalMinor = 1, Dorian = 2, Mixolydian = 3, PentatonicMajor = 4, Lydian = 5 }

public sealed class BgmTransportClock
{
    public const uint Ppqn = 960;
    private readonly double _fs;
    private double _tickAccum;

    public double Bpm { get; private set; }
    public double TargetBpm { get; private set; }
    public double SlewBpmPerSec { get; private set; } = 40.0;
    public double SwingRatio { get; set; } = 0.50;
    public uint BeatsPerBar { get; }
    public ulong TotalTicks { get; private set; }
    public uint CurrentBar { get; private set; }
    public uint CurrentBeat { get; private set; }
    public uint CurrentStep16 { get; private set; }

    [DllImport("pra_granular_and_bgm_sequencer", CallingConvention = CallingConvention.Cdecl)]
    public static extern int pra_bgm_quantize_to_scale(int midiNote, int rootPc, int scale);

    public BgmTransportClock(double sampleRateHz = 48000.0, double bpm = 112.0, uint beatsPerBar = 4)
    {
        _fs = Math.Clamp(sampleRateHz, 8000.0, 192000.0);
        Bpm = TargetBpm = Math.Clamp(bpm, 30.0, 300.0);
        BeatsPerBar = Math.Clamp(beatsPerBar, 1u, 16u);
    }

    public void SetTempoRamp(double targetBpm, double slewBpmPerSec = 40.0)
    {
        TargetBpm = Math.Clamp(targetBpm, 30.0, 300.0);
        SlewBpmPerSec = Math.Clamp(slewBpmPerSec, 1.0, 500.0);
    }

    public uint Advance(int frames)
    {
        if (frames <= 0) return 0;
        double dt = frames / _fs;
        double diff = TargetBpm - Bpm;
        double maxDelta = SlewBpmPerSec * dt;
        Bpm = Math.Abs(diff) <= maxDelta ? TargetBpm : Bpm + Math.Sign(diff) * maxDelta;

        _tickAccum += (Bpm / 60.0) * Ppqn * dt;
        uint elapsed = (uint)Math.Floor(_tickAccum);
        _tickAccum -= elapsed;
        TotalTicks += elapsed;

        ulong ticksPerBar = (ulong)Ppqn * BeatsPerBar;
        CurrentBar = (uint)(TotalTicks / ticksPerBar);
        ulong barTicks = TotalTicks % ticksPerBar;
        CurrentBeat = (uint)(barTicks / Ppqn);
        CurrentStep16 = (uint)((barTicks / (Ppqn / 4)) % (BeatsPerBar * 4));
        return elapsed;
    }

    public static bool[] GenerateEuclideanRhythm(int pulses, int steps, int rotation = 0)
    {
        int n = Math.Clamp(steps, 1, 32);
        int k = Math.Clamp(pulses, 0, n);
        var raw = new bool[n];
        int bucket = 0;
        for (int i = 0; i < n; i++)
        {
            bucket += k;
            if (bucket >= n) { bucket -= n; raw[i] = true; }
        }
        var rotated = new bool[n];
        int r = ((rotation % n) + n) % n;
        for (int i = 0; i < n; i++) rotated[(i + r) % n] = raw[i];
        return rotated;
    }

    public static int QuantizeToScale(int midiNote, int rootPitchClass, MusicScaleMode scale)
    {
        ReadOnlySpan<ushort> masks = stackalloc ushort[] { 0x0AB5, 0x05AD, 0x06AD, 0x06B5, 0x0295, 0x0AD5 };
        int clamped = Math.Clamp(midiNote, 0, 127);
        int root = ((rootPitchClass % 12) + 12) % 12;
        ushort mask = masks[(int)scale % masks.Length];
        for (int d = 0; d <= 6; d++)
        {
            if (clamped + d <= 127)
            {
                int pc = (((clamped + d - root) % 12) + 12) % 12;
                if ((mask & (1 << pc)) != 0) return clamped + d;
            }
            if (d > 0 && clamped - d >= 0)
            {
                int pc = (((clamped - d - root) % 12) + 12) % 12;
                if ((mask & (1 << pc)) != 0) return clamped - d;
            }
        }
        return clamped;
    }

    public static double SwingDelaySeconds(double bpm, double swingRatio, uint step16)
    {
        if ((step16 & 1u) == 0u) return 0.0;
        double b = Math.Clamp(bpm, 30.0, 300.0);
        double sw = Math.Clamp(swingRatio, 0.50, 0.72);
        return (sw - 0.50) * (60.0 / (b * 2.0));
    }
}

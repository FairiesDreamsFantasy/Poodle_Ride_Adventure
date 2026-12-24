// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio Ring Buffer, Resampler & Prosody Bridge (C# 12)

#nullable enable

using System;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Text;

namespace PoodleRideAdventure.System.Sound.NativeKernels.AudioBufferAndProsody;

public enum VowelFormantId { A = 0, E = 1, I = 2, O = 3, U = 4 }

public sealed class StereoSpscRingBuffer
{
    public const int CapacityFrames = 4096;
    private const uint Mask = CapacityFrames - 1;
    private readonly float[] _left = new float[CapacityFrames];
    private readonly float[] _right = new float[CapacityFrames];
    private uint _writeIdx;
    private uint _readIdx;

    public ulong OverrunCount { get; private set; }
    public ulong UnderrunCount { get; private set; }
    public uint AvailableRead => _writeIdx - _readIdx;
    public uint AvailableWrite => CapacityFrames - AvailableRead;

    public uint Push(ReadOnlySpan<float> left, ReadOnlySpan<float> right)
    {
        uint frames = (uint)Math.Min(left.Length, right.Length);
        uint avail = AvailableWrite;
        if (frames > avail)
        {
            OverrunCount += frames - avail;
            frames = avail;
        }
        for (uint i = 0; i < frames; i++)
        {
            uint slot = (_writeIdx + i) & Mask;
            _left[slot] = float.IsFinite(left[(int)i]) ? left[(int)i] : 0f;
            _right[slot] = float.IsFinite(right[(int)i]) ? right[(int)i] : 0f;
        }
        _writeIdx += frames;
        return frames;
    }

    public uint Pop(Span<float> left, Span<float> right)
    {
        uint frames = (uint)Math.Min(left.Length, right.Length);
        uint avail = AvailableRead;
        uint toRead = frames;
        if (toRead > avail)
        {
            UnderrunCount += toRead - avail;
            toRead = avail;
        }
        for (uint i = 0; i < toRead; i++)
        {
            uint slot = (_readIdx + i) & Mask;
            left[(int)i] = _left[slot];
            right[(int)i] = _right[slot];
        }
        for (uint i = toRead; i < frames; i++)
        {
            left[(int)i] = 0f;
            right[(int)i] = 0f;
        }
        _readIdx += toRead;
        return toRead;
    }
}

public sealed record TtsUtteranceEntry(ulong TextHash, uint Priority, double ScheduledMs, double DurationEstMs, bool InterruptCurrent);

public sealed class IpadosSafeTtsScheduler
{
    private readonly double _minStaggerMs;
    private readonly double _dedupWindowMs = 650.0;
    private readonly List<TtsUtteranceEntry> _queue = new(32);
    private double _lastDispatchMs = -10000.0;
    private double _lastSpokenMs = -10000.0;
    private ulong _lastSpokenHash;

    [DllImport("pra_audio_buffer_and_prosody", CallingConvention = CallingConvention.Cdecl)]
    public static extern double pra_resampler_blackman_sinc(double x, int halfTaps);

    public IpadosSafeTtsScheduler(bool ipadosSafeMode = true)
    {
        _minStaggerMs = ipadosSafeMode ? 180.0 : 45.0;
    }

    public static ulong Fnv1a64(string text)
    {
        ulong h = 14695981039346656037UL;
        foreach (byte b in Encoding.UTF8.GetBytes(text))
        {
            h ^= b;
            h *= 1099511628211UL;
        }
        return h;
    }

    public bool Enqueue(string text, uint priority, bool interruptCurrent, double nowMs)
    {
        if (string.IsNullOrEmpty(text)) return false;
        ulong hash = Fnv1a64(text);
        if (hash == _lastSpokenHash && (nowMs - _lastSpokenMs) < _dedupWindowMs) return false;
        if (_queue.Exists(u => u.TextHash == hash)) return false;
        if (interruptCurrent) _queue.Clear();
        if (_queue.Count >= 32) return false;

        double estMs = Math.Clamp(text.Length * 62.0, 260.0, 9000.0);
        var entry = new TtsUtteranceEntry(hash, priority, nowMs, estMs, interruptCurrent);
        int idx = _queue.FindIndex(u => u.Priority < priority);
        if (idx < 0) _queue.Add(entry);
        else _queue.Insert(idx, entry);
        return true;
    }

    public TtsUtteranceEntry? PollNext(double nowMs)
    {
        if (_queue.Count == 0 || (nowMs - _lastDispatchMs) < _minStaggerMs) return null;
        var next = _queue[0];
        _queue.RemoveAt(0);
        _lastDispatchMs = nowMs;
        _lastSpokenHash = next.TextHash;
        _lastSpokenMs = nowMs;
        return next;
    }

    public static double BlackmanSinc(double x, int halfTaps)
    {
        if (halfTaps <= 0) return 0.0;
        double ax = Math.Abs(x);
        if (ax >= halfTaps) return 0.0;
        double sinc = ax < 1.0e-8 ? 1.0 : Math.Sin(Math.PI * x) / (Math.PI * x);
        double ratio = x / halfTaps;
        double win = 0.42 + 0.50 * Math.Cos(Math.PI * ratio) + 0.08 * Math.Cos(2.0 * Math.PI * ratio);
        return sinc * win;
    }
}

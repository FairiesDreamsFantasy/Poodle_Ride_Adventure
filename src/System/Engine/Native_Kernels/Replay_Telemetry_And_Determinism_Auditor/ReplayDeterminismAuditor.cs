// SPDX-License-Identifier: GPL-3.0-or-later
// ReplayDeterminismAuditor.cs — C# 12 RLE Input Tape, Quantized State Hash, & Frame Jitter

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Engine.Determinism
{
    public readonly record struct InputRun(uint InputMask, uint RepeatFrames);

    public sealed class ReplayTape
    {
        private readonly List<InputRun> _runs = new();
        public ulong TotalFrames { get; private set; }
        public ulong InitialSeed { get; }

        public ReplayTape(ulong seed = 0xC0FFEEUL) => InitialSeed = seed;

        public void Record(uint inputMask)
        {
            if (_runs.Count > 0 && _runs[^1].InputMask == inputMask && _runs[^1].RepeatFrames < uint.MaxValue)
            {
                var last = _runs[^1];
                _runs[^1] = last with { RepeatFrames = last.RepeatFrames + 1 };
            }
            else
            {
                _runs.Add(new InputRun(inputMask, 1));
            }
            TotalFrames++;
        }

        public uint? Sample(ulong frameIndex)
        {
            if (frameIndex >= TotalFrames) return null;
            ulong cur = 0;
            foreach (var r in _runs)
            {
                if (frameIndex < cur + r.RepeatFrames) return r.InputMask;
                cur += r.RepeatFrames;
            }
            return null;
        }

        public double CompressionRatio => _runs.Count == 0 ? 1.0 : (TotalFrames * 4.0) / (_runs.Count * 8.0);
    }

    public sealed class DeterminismAuditor
    {
        private const ulong FnvOffset = 14695981039346656037UL;
        private const ulong FnvPrime = 1099511628211UL;
        public ulong RollingHash { get; private set; }

        public DeterminismAuditor(ulong seed = 0xC0FFEEUL) => RollingHash = Mix(FnvOffset, seed);

        private static ulong Mix(ulong h, ulong v)
        {
            for (int i = 0; i < 8; i++)
            {
                h ^= (v >> (i * 8)) & 0xFFUL;
                h *= FnvPrime;
            }
            return h;
        }

        private static ulong Quant(double v) => double.IsFinite(v) ? (ulong)(long)Math.Round(v * 1000.0) : 0UL;

        public ulong HashStep(ulong tick, uint areaId, uint poodleId, double x, double y, double z, double headingDeg)
        {
            ulong h = Mix(RollingHash, tick);
            h = Mix(h, ((ulong)areaId << 32) | poodleId);
            h = Mix(h, Quant(x));
            h = Mix(h, Quant(y));
            h = Mix(h, Quant(z));
            RollingHash = Mix(h, Quant(headingDeg));
            return RollingHash;
        }
    }
}

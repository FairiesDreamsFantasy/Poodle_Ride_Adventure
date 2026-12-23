// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Fixed Clock, Token-Guarded Scheduler, xoshiro256** PRNG & Resource Budgeter (C# 12)

using System;
using System.Collections.Generic;
using System.Numerics;

namespace PoodleRideAdventure.System.Engine.NativeKernels.FixedClockAndScheduler
{
    public enum SchedCategory { General = 0, Hoofstep = 1, JumpLanding = 2, ElevatorChime = 3, PortalWarmup = 4, AmbientCue = 5 }
    public enum RamPressureTier { Optimal = 0, Moderate = 1, Elevated = 2, CriticalIpadOs = 3 }

    public readonly record struct ScheduledEvent(ulong EventId, uint Generation, SchedCategory Category, double FireTimeSec, int PayloadA, double PayloadB);

    public sealed class FixedClock
    {
        public double FixedDtSec { get; }
        public double SimTimeSec { get; private set; }
        public double Alpha { get; private set; }
        public ulong TickCount { get; private set; }
        public bool Paused { get; private set; }
        private double _accum;

        public FixedClock(double fixedDtSec = 1.0 / 60.0) =>
            FixedDtSec = (double.IsFinite(fixedDtSec) && fixedDtSec >= 0.001 && fixedDtSec <= 0.1) ? fixedDtSec : 1.0 / 60.0;

        public void SetPaused(bool paused) { Paused = paused; if (paused) { _accum = 0; Alpha = 0; } }

        public int Advance(double rawDtSec)
        {
            if (Paused || !double.IsFinite(rawDtSec) || rawDtSec <= 0.0) return 0;
            _accum += Math.Min(rawDtSec, 0.10);
            int steps = 0;
            while (_accum >= FixedDtSec && steps < 6) { _accum -= FixedDtSec; SimTimeSec += FixedDtSec; TickCount++; steps++; }
            if (_accum > FixedDtSec) _accum %= FixedDtSec;
            Alpha = Math.Clamp(_accum / FixedDtSec, 0.0, 1.0);
            return steps;
        }
    }

    public sealed class EventTimeline
    {
        private double _nowSec;
        private uint _gen = 1;
        private ulong _nextId = 1;
        private readonly List<ScheduledEvent> _events = new();

        public ulong Schedule(SchedCategory cat, double delaySec, int payloadA, double payloadB)
        {
            if (!double.IsFinite(delaySec)) return 0;
            ulong id = _nextId++;
            _events.Add(new ScheduledEvent(id, _gen, cat, _nowSec + Math.Max(0.0, delaySec), payloadA, double.IsFinite(payloadB) ? payloadB : 0.0));
            return id;
        }

        public int CancelCategory(SchedCategory cat) => _events.RemoveAll(e => e.Category == cat);

        public uint InvalidateAllOnPauseOrExit() { _gen++; _events.Clear(); return _gen; }

        public List<ScheduledEvent> AdvanceAndPop(double dtSec)
        {
            var fired = new List<ScheduledEvent>();
            if (!double.IsFinite(dtSec) || dtSec < 0.0) return fired;
            _nowSec += dtSec;
            for (int i = _events.Count - 1; i >= 0; i--)
            {
                var e = _events[i];
                if (e.Generation != _gen) { _events.RemoveAt(i); continue; }
                if (e.FireTimeSec <= _nowSec + 1e-12) { fired.Add(e); _events.RemoveAt(i); }
            }
            fired.Sort((a, b) => a.FireTimeSec != b.FireTimeSec ? a.FireTimeSec.CompareTo(b.FireTimeSec) : a.EventId.CompareTo(b.EventId));
            return fired;
        }
    }

    public sealed class Xoshiro256SS
    {
        private readonly ulong[] _s = new ulong[4];

        public Xoshiro256SS(ulong seed = 0x517cc1b727220a95UL)
        {
            ulong sm = seed != 0 ? seed : 0x517cc1b727220a95UL;
            for (int i = 0; i < 4; i++)
            {
                ulong z = (sm += 0x9e3779b97f4a7c15UL);
                z = (z ^ (z >> 30)) * 0xbf58476d1ce4e5b9UL;
                z = (z ^ (z >> 27)) * 0x94d049bb133111ebUL;
                _s[i] = z ^ (z >> 31);
            }
        }

        public ulong NextU64()
        {
            ulong res = BitOperations.RotateLeft(_s[1] * 5UL, 7) * 9UL;
            ulong t = _s[1] << 17;
            _s[2] ^= _s[0]; _s[3] ^= _s[1]; _s[1] ^= _s[2]; _s[0] ^= _s[3];
            _s[2] ^= t; _s[3] = BitOperations.RotateLeft(_s[3], 45);
            return res;
        }

        public double NextUnit() => (NextU64() >> 11) * (1.0 / 9007199254740992.0);
    }

    public sealed class HardwareBudget
    {
        public double TargetFrameMs { get; }
        public double EwmaFrameMs { get; private set; }
        public double HeapLimitMb { get; }
        public RamPressureTier RamTier { get; private set; } = RamPressureTier.Optimal;
        public int RecommendedMaxAudioVoices { get; private set; } = 32;
        public int RecommendedParticleCap { get; private set; } = 256;
        public bool ShouldTrimCaches { get; private set; }

        public HardwareBudget(double targetFps = 60.0, double heapLimitMb = 512.0)
        {
            TargetFrameMs = 1000.0 / Math.Clamp(targetFps, 24.0, 240.0);
            EwmaFrameMs = TargetFrameMs;
            HeapLimitMb = Math.Clamp(heapLimitMb, 128.0, 16384.0);
        }

        public void Update(double frameMs, double heapUsedMb)
        {
            double fm = Math.Clamp(double.IsFinite(frameMs) ? frameMs : TargetFrameMs, 0.5, 250.0);
            EwmaFrameMs = 0.90 * EwmaFrameMs + 0.10 * fm;
            double ratio = Math.Max(0.0, heapUsedMb) / HeapLimitMb;
            if (ratio >= 0.82 || EwmaFrameMs > TargetFrameMs * 1.85)
            { RamTier = RamPressureTier.CriticalIpadOs; RecommendedMaxAudioVoices = 12; RecommendedParticleCap = 48; ShouldTrimCaches = true; }
            else if (ratio >= 0.65 || EwmaFrameMs > TargetFrameMs * 1.35)
            { RamTier = RamPressureTier.Elevated; RecommendedMaxAudioVoices = 18; RecommendedParticleCap = 112; ShouldTrimCaches = true; }
            else if (ratio >= 0.45)
            { RamTier = RamPressureTier.Moderate; RecommendedMaxAudioVoices = 24; RecommendedParticleCap = 180; ShouldTrimCaches = false; }
            else
            { RamTier = RamPressureTier.Optimal; RecommendedMaxAudioVoices = 32; RecommendedParticleCap = 256; ShouldTrimCaches = false; }
        }
    }
}

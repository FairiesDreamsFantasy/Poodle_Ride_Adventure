// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Deterministic 32-Bus Audio Mixer & Graph Kernel (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.Sound.NativeKernels.VoiceMixerAndAudioGraph
{
    public enum MixerBusId
    {
        Master = 0,
        PoodleVocals = 1,
        Hoofsteps = 2,
        JumpLandings = 3,
        EnvironmentReverb = 4,
        Ambience = 5,
        Bgm = 6,
        UiTts = 7,
        BabylonianIsolated = 8
    }

    public sealed class SmoothParam
    {
        public double Current { get; private set; }
        public double Target { get; private set; }
        public double Coeff { get; }
        public double MinVal { get; }
        public double MaxVal { get; }

        public SmoothParam(double initial, double timeSec, double sampleRate, double minVal, double maxVal)
        {
            MinVal = minVal;
            MaxVal = maxVal;
            Current = Math.Clamp(AudioMixerMath.Sanitize(initial), minVal, maxVal);
            Target = Current;
            Coeff = AudioMixerMath.TimeConstantCoeff(timeSec, sampleRate);
        }

        public void SetTarget(double target) =>
            Target = Math.Clamp(AudioMixerMath.Sanitize(target), MinVal, MaxVal);

        public double Step()
        {
            double delta = Target - Current;
            Current = Math.Abs(delta) < 1e-12 ? Target : Current + delta * Coeff;
            return AudioMixerMath.Sanitize(Current);
        }
    }

    public readonly record struct BusSend(int TargetBus, double Gain, bool PreFader);

    public sealed class BusMeter
    {
        public double PeakL { get; private set; }
        public double PeakR { get; private set; }
        public double RmsSqL { get; private set; }
        public double RmsSqR { get; private set; }
        public ulong ClipSamples { get; private set; }
        private readonly double _attackCoeff;
        private readonly double _releaseCoeff;

        public BusMeter(double sampleRate)
        {
            _attackCoeff = AudioMixerMath.TimeConstantCoeff(0.002, sampleRate);
            _releaseCoeff = AudioMixerMath.TimeConstantCoeff(0.250, sampleRate);
        }

        public void Update(double l, double r)
        {
            double al = Math.Abs(l);
            double ar = Math.Abs(r);
            if (al > 1.0 || ar > 1.0) ClipSamples++;
            PeakL = AudioMixerMath.Sanitize(PeakL + (al - PeakL) * (al > PeakL ? _attackCoeff : _releaseCoeff));
            PeakR = AudioMixerMath.Sanitize(PeakR + (ar - PeakR) * (ar > PeakR ? _attackCoeff : _releaseCoeff));
            RmsSqL = AudioMixerMath.Sanitize(RmsSqL + (l * l - RmsSqL) * _releaseCoeff);
            RmsSqR = AudioMixerMath.Sanitize(RmsSqR + (r * r - RmsSqR) * _releaseCoeff);
        }

        public (double PeakLDb, double PeakRDb, double RmsLDb, double RmsRDb) ReadDb() =>
            (AudioMixerMath.LinearToDb(PeakL),
             AudioMixerMath.LinearToDb(PeakR),
             AudioMixerMath.LinearToDb(Math.Sqrt(Math.Max(0.0, RmsSqL))),
             AudioMixerMath.LinearToDb(Math.Sqrt(Math.Max(0.0, RmsSqR))));
    }

    public static class AudioMixerMath
    {
        public static double Sanitize(double x) => (!double.IsFinite(x) || Math.Abs(x) < 1e-24) ? 0.0 : x;

        public static double DbToLinear(double db) =>
            (!double.IsFinite(db) || db <= -144.0) ? 0.0 : Math.Pow(10.0, Math.Clamp(db, -144.0, 36.0) / 20.0);

        public static double LinearToDb(double lin) =>
            (!double.IsFinite(lin) || lin <= 1e-7) ? -140.0 : 20.0 * Math.Log10(lin);

        public static double TimeConstantCoeff(double timeSec, double sampleRate)
        {
            double sr = Math.Clamp(sampleRate, 8000.0, 192000.0);
            if (!double.IsFinite(timeSec) || timeSec <= 1e-6) return 1.0;
            return 1.0 - Math.Exp(-1.0 / (timeSec * sr));
        }

        public static (double GainL, double GainR) EqualPowerPan(double pan)
        {
            double theta = (Math.Clamp(Sanitize(pan), -1.0, 1.0) + 1.0) * (Math.PI * 0.25);
            return (Math.Cos(theta), Math.Sin(theta));
        }

        public static (double GainA, double GainB) EqualPowerCrossfade(double xfade)
        {
            double theta = Math.Clamp(Sanitize(xfade), 0.0, 1.0) * (Math.PI * 0.5);
            return (Math.Cos(theta), Math.Sin(theta));
        }

        public static double SoftClipTanh(double x, double drive)
        {
            double c = Sanitize(x);
            double d = Math.Clamp(Sanitize(drive), 0.25, 12.0);
            double norm = Math.Tanh(d);
            return Math.Abs(norm) < 1e-9 ? c : Math.Tanh(c * d) / norm;
        }
    }

    public sealed class AudioGraphMixer
    {
        public const int MaxBuses = 32;
        public const int MaxVoices = 64;
        private readonly double _sampleRate;
        private readonly int _maxVoices;
        private readonly BusState[] _buses = new BusState[MaxBuses];
        private readonly List<int> _topoOrder = new(MaxBuses);
        private readonly VoiceSlot[] _voices = new VoiceSlot[MaxVoices];

        public sealed class BusState
        {
            public bool Active;
            public bool Muted;
            public bool Solo;
            public int ParentBus = -1;
            public bool SoftClipEnabled;
            public double SoftClipDrive = 1.5;
            public SmoothParam FaderGain;
            public SmoothParam Pan;
            public List<BusSend> Sends = new();
            public BusMeter Meter;
            public double AccumL;
            public double AccumR;
            public double OutL;
            public double OutR;

            public BusState(double sampleRate)
            {
                FaderGain = new SmoothParam(1.0, 0.010, sampleRate, 0.0, 8.0);
                Pan = new SmoothParam(0.0, 0.010, sampleRate, -1.0, 1.0);
                Meter = new BusMeter(sampleRate);
            }
        }

        public struct VoiceSlot
        {
            public uint VoiceId;
            public bool Active;
            public int BusId;
            public int Priority;
            public double AgeSec;
            public double RmsLevel;
            public bool IsProtectedCrafted;
        }

        public AudioGraphMixer(double sampleRate = 48000.0, int maxVoices = 24)
        {
            _sampleRate = Math.Clamp(sampleRate, 8000.0, 192000.0);
            _maxVoices = Math.Clamp(maxVoices, 4, MaxVoices);
            for (int i = 0; i < MaxBuses; i++) _buses[i] = new BusState(_sampleRate);

            _buses[0].Active = true;
            _buses[0].ParentBus = -1;
            _buses[0].SoftClipEnabled = true;
            _buses[0].SoftClipDrive = 1.25;
            for (int i = 1; i <= (int)MixerBusId.BabylonianIsolated; i++)
            {
                _buses[i].Active = true;
                _buses[i].ParentBus = 0;
            }
            RebuildTopology();
        }

        public bool ConfigureBus(int busId, int parentBus, double gainDb, double pan, bool softClip)
        {
            if (busId < 0 || busId >= MaxBuses || (busId == 0 && parentBus >= 0) || parentBus >= MaxBuses || parentBus == busId)
                return false;
            var b = _buses[busId];
            b.Active = true;
            b.ParentBus = parentBus;
            b.SoftClipEnabled = softClip;
            b.FaderGain.SetTarget(AudioMixerMath.DbToLinear(gainDb));
            b.Pan.SetTarget(pan);
            return RebuildTopology();
        }

        public bool AddSend(int srcBus, int dstBus, double gainDb, bool preFader)
        {
            if (srcBus < 0 || srcBus >= MaxBuses || dstBus < 0 || dstBus >= MaxBuses || srcBus == dstBus)
                return false;
            if (srcBus == (int)MixerBusId.BabylonianIsolated && dstBus == (int)MixerBusId.EnvironmentReverb)
                return false;
            _buses[srcBus].Sends.Add(new BusSend(dstBus, AudioMixerMath.DbToLinear(gainDb), preFader));
            return RebuildTopology();
        }

        public bool RebuildTopology()
        {
            int[] inDeg = new int[MaxBuses];
            int activeTotal = 0;
            for (int i = 0; i < MaxBuses; i++)
            {
                if (!_buses[i].Active) continue;
                activeTotal++;
                int p = _buses[i].ParentBus;
                if (p >= 0 && p < MaxBuses && _buses[p].Active) inDeg[p]++;
                foreach (var s in _buses[i].Sends)
                    if (s.TargetBus >= 0 && s.TargetBus < MaxBuses && _buses[s.TargetBus].Active) inDeg[s.TargetBus]++;
            }

            Queue<int> q = new();
            for (int i = 0; i < MaxBuses; i++)
                if (_buses[i].Active && inDeg[i] == 0) q.Enqueue(i);

            _topoOrder.Clear();
            while (q.Count > 0)
            {
                int u = q.Dequeue();
                _topoOrder.Add(u);
                int p = _buses[u].ParentBus;
                if (p >= 0 && p < MaxBuses && _buses[p].Active && --inDeg[p] == 0) q.Enqueue(p);
                foreach (var s in _buses[u].Sends)
                    if (s.TargetBus >= 0 && s.TargetBus < MaxBuses && _buses[s.TargetBus].Active && --inDeg[s.TargetBus] == 0)
                        q.Enqueue(s.TargetBus);
            }
            return _topoOrder.Count == activeTotal;
        }

        public void ClearAccumulators()
        {
            for (int i = 0; i < MaxBuses; i++) { _buses[i].AccumL = 0.0; _buses[i].AccumR = 0.0; }
        }

        public void InjectBus(int busId, double l, double r)
        {
            if (busId < 0 || busId >= MaxBuses || !_buses[busId].Active) return;
            _buses[busId].AccumL += AudioMixerMath.Sanitize(l);
            _buses[busId].AccumR += AudioMixerMath.Sanitize(r);
        }

        public (double MasterL, double MasterR) ProcessFrame()
        {
            bool anySolo = false;
            for (int i = 1; i < MaxBuses; i++)
                if (_buses[i].Active && _buses[i].Solo) { anySolo = true; break; }

            const double sqrt2 = 1.4142135623730951;
            foreach (int id in _topoOrder)
            {
                var b = _buses[id];
                double inL = AudioMixerMath.Sanitize(b.AccumL);
                double inR = AudioMixerMath.Sanitize(b.AccumR);
                foreach (var s in b.Sends)
                    if (s.PreFader) { _buses[s.TargetBus].AccumL += inL * s.Gain; _buses[s.TargetBus].AccumR += inR * s.Gain; }

                double gain = b.FaderGain.Step();
                var (pl, pr) = AudioMixerMath.EqualPowerPan(b.Pan.Step());
                bool audible = !b.Muted && (id == 0 || !anySolo || b.Solo);
                double outL = audible ? inL * gain * pl * sqrt2 : 0.0;
                double outR = audible ? inR * gain * pr * sqrt2 : 0.0;
                if (b.SoftClipEnabled)
                {
                    outL = AudioMixerMath.SoftClipTanh(outL, b.SoftClipDrive);
                    outR = AudioMixerMath.SoftClipTanh(outR, b.SoftClipDrive);
                }
                b.OutL = AudioMixerMath.Sanitize(outL);
                b.OutR = AudioMixerMath.Sanitize(outR);
                b.Meter.Update(b.OutL, b.OutR);
                foreach (var s in b.Sends)
                    if (!s.PreFader) { _buses[s.TargetBus].AccumL += b.OutL * s.Gain; _buses[s.TargetBus].AccumR += b.OutR * s.Gain; }
                if (b.ParentBus >= 0 && b.ParentBus < MaxBuses)
                {
                    _buses[b.ParentBus].AccumL += b.OutL;
                    _buses[b.ParentBus].AccumR += b.OutR;
                }
            }
            return (_buses[0].OutL, _buses[0].OutR);
        }

        public int AllocateVoice(uint voiceId, int busId, int priority, double rmsLevel, bool isProtectedCrafted)
        {
            if (busId < 0 || busId >= MaxBuses) return -1;
            int freeSlot = -1;
            for (int i = 0; i < _maxVoices; i++)
            {
                if (_voices[i].Active && _voices[i].VoiceId == voiceId)
                {
                    _voices[i].BusId = busId;
                    _voices[i].Priority = priority;
                    _voices[i].RmsLevel = AudioMixerMath.Sanitize(rmsLevel);
                    _voices[i].AgeSec = 0.0;
                    return i;
                }
                if (!_voices[i].Active && freeSlot < 0) freeSlot = i;
            }
            if (freeSlot >= 0)
            {
                _voices[freeSlot] = new VoiceSlot
                {
                    VoiceId = voiceId, Active = true, BusId = busId, Priority = priority,
                    AgeSec = 0.0, RmsLevel = AudioMixerMath.Sanitize(rmsLevel), IsProtectedCrafted = isProtectedCrafted
                };
                return freeSlot;
            }
            int victim = -1;
            double lowestScore = double.MaxValue;
            for (int i = 0; i < _maxVoices; i++)
            {
                var v = _voices[i];
                if (v.IsProtectedCrafted && !isProtectedCrafted) continue;
                if (v.Priority > priority) continue;
                double score = v.Priority * 100.0 + v.RmsLevel * 20.0 - v.AgeSec * 2.0;
                if (score < lowestScore) { lowestScore = score; victim = i; }
            }
            if (victim < 0) return -2;
            _voices[victim] = new VoiceSlot
            {
                VoiceId = voiceId, Active = true, BusId = busId, Priority = priority,
                AgeSec = 0.0, RmsLevel = AudioMixerMath.Sanitize(rmsLevel), IsProtectedCrafted = isProtectedCrafted
            };
            return victim;
        }
    }
}

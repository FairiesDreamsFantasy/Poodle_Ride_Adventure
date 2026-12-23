// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Geometry-Driven Eyring-Norris-Knudsen Reverb Bridge (C# 12)
// Derives RT60, ISO 9613-1 air damping, image-source early reflections, and
// Schroeder FDN comb/allpass DSP strictly from physical room cavity geometry.

using System;

namespace PoodleRideAdventure.System.Sound.Reverb
{
    public enum AcousticEnclosure : byte
    {
        IndoorRoom = 0,
        OpenPorch = 1,
        Archway = 2,
        MeditationHall = 3,
        OutdoorCourtyard = 4
    }

    public readonly struct RoomCavity
    {
        public double WidthFt { get; init; }
        public double LengthFt { get; init; }
        public double CeilingFt { get; init; }
        public double FloorAlpha { get; init; }
        public double CeilingAlpha { get; init; }
        public double WallAlpha { get; init; }
        public double TemperatureC { get; init; }
        public double RelativeHumidityPct { get; init; }
        public double ListenerDistanceM { get; init; }
        public AcousticEnclosure Enclosure { get; init; }
    }

    public readonly struct EarlyReflectionTap
    {
        public double DelaySec { get; init; }
        public double Gain { get; init; }
        public double Pan { get; init; }
    }

    public sealed class DerivedReverbProfile
    {
        public double VolumeM3 { get; init; }
        public double SurfaceAreaM2 { get; init; }
        public double MeanAbsorption { get; init; }
        public double AirAttenuationM { get; init; }
        public double Rt60Sec { get; init; }
        public double RoomConstantM2 { get; init; }
        public double CriticalDistanceM { get; init; }
        public double WetGain { get; init; }
        public double DryGain { get; init; }
        public double PreDelaySec { get; init; }
        public double SchroederFeedback { get; init; }
        public double HfDampingHz { get; init; }
        public bool BypassDryZone { get; init; }
        public EarlyReflectionTap[] EarlyTaps { get; init; } = Array.Empty<EarlyReflectionTap>();
    }

    public sealed class EyringNorrisReverbBridge
    {
        public const double SpeedOfSoundMs = 343.2;
        public const double FeetToMeters = 0.3048;
        public const double MaxBiboFeedback = 0.96;

        private sealed class CombChannel
        {
            public float[] Buffer;
            public int Idx;
            public float Feedback;
            public float Damp;
            public float LpState;

            public CombChannel(int len) => Buffer = new float[len];

            public float Tick(float x)
            {
                float delayed = Buffer[Idx];
                LpState = Sanitize(delayed * (1f - Damp) + LpState * Damp);
                Buffer[Idx] = Sanitize(x + LpState * Feedback);
                if (++Idx >= Buffer.Length) Idx = 0;
                return delayed;
            }
        }

        private sealed class AllpassChannel
        {
            public float[] Buffer;
            public int Idx;
            public float Feedback = 0.5f;

            public AllpassChannel(int len) => Buffer = new float[len];

            public float Tick(float x)
            {
                float delayed = Buffer[Idx];
                float o = Sanitize(-x + delayed);
                Buffer[Idx] = Sanitize(x + delayed * Feedback);
                if (++Idx >= Buffer.Length) Idx = 0;
                return o;
            }
        }

        private readonly double _sampleRateHz;
        private readonly CombChannel[] _combsL = new CombChannel[4];
        private readonly CombChannel[] _combsR = new CombChannel[4];
        private readonly AllpassChannel[] _allpassL = new AllpassChannel[2];
        private readonly AllpassChannel[] _allpassR = new AllpassChannel[2];
        private float _wetGain;
        private float _dryGain = 1f;
        private bool _bypassed = true;

        public EyringNorrisReverbBridge(double sampleRateHz = 48000.0)
        {
            _sampleRateHz = SafeClamp(sampleRateHz, 22050.0, 192000.0);
            double[] combMs = { 29.7, 37.1, 41.1, 43.7 };
            double[] apMs = { 5.0, 1.7 };
            for (int i = 0; i < 4; i++)
            {
                _combsL[i] = new CombChannel(Math.Max(16, (int)Math.Round(combMs[i] * 0.001 * _sampleRateHz)));
                _combsR[i] = new CombChannel(Math.Max(16, (int)Math.Round((combMs[i] + 0.55) * 0.001 * _sampleRateHz)));
            }
            for (int i = 0; i < 2; i++)
            {
                _allpassL[i] = new AllpassChannel(Math.Max(8, (int)Math.Round(apMs[i] * 0.001 * _sampleRateHz)));
                _allpassR[i] = new AllpassChannel(Math.Max(8, (int)Math.Round((apMs[i] + 0.25) * 0.001 * _sampleRateHz)));
            }
        }

        private static double SafeClamp(double v, double lo, double hi) =>
            double.IsFinite(v) ? Math.Clamp(v, lo, hi) : lo;

        private static float Sanitize(float v) =>
            (!float.IsFinite(v) || MathF.Abs(v) < 1e-24f) ? 0f : Math.Clamp(v, -2f, 2f);

        public static double Iso9613AirAbsorptionM(double freqHz, double tempC, double rhPct)
        {
            double f = SafeClamp(freqHz, 63.0, 16000.0);
            double tK = SafeClamp(tempC + 273.15, 240.0, 330.0);
            double tRel = tK / 293.15;
            double rh = SafeClamp(rhPct, 5.0, 100.0);

            double cSat = -6.8346 * Math.Pow(273.16 / tK, 1.261) + 4.6151;
            double hMol = rh * Math.Pow(10.0, cSat);

            double frO = 24.0 + 4.04e4 * hMol * ((0.02 + hMol) / (0.391 + hMol));
            double frN = Math.Pow(tRel, -0.5) *
                         (9.0 + 280.0 * hMol * Math.Exp(-4.170 * (Math.Pow(tRel, -1.0 / 3.0) - 1.0)));

            double f2 = f * f;
            double classic = 1.84e-11 * Math.Sqrt(tRel);
            double o2 = 0.01275 * Math.Exp(-2239.1 / tK) / (frO + f2 / frO);
            double n2 = 0.1068 * Math.Exp(-3352.0 / tK) / (frN + f2 / frN);

            double alphaDbM = 8.686 * f2 * (classic + Math.Pow(tRel, -2.5) * (o2 + n2));
            return SafeClamp(alphaDbM / 4.342944819, 0.0001, 0.08);
        }

        public static DerivedReverbProfile DeriveProfile(in RoomCavity cavity, double sampleRateHz)
        {
            double fs = SafeClamp(sampleRateHz, 22050.0, 192000.0);
            double wM = SafeClamp(cavity.WidthFt, 4.0, 5000.0) * FeetToMeters;
            double lM = SafeClamp(cavity.LengthFt, 4.0, 5000.0) * FeetToMeters;
            double hM = SafeClamp(cavity.CeilingFt, 7.0, 200.0) * FeetToMeters;

            double vol = wM * lM * hM;
            double sFloor = wM * lM;
            double sWalls = 2.0 * (wM + lM) * hM;
            double sTotal = 2.0 * sFloor + sWalls;

            double aFloor = SafeClamp(cavity.FloorAlpha, 0.01, 0.99);
            double aCeil = SafeClamp(cavity.CeilingAlpha, 0.01, 0.99);
            double aWall = SafeClamp(cavity.WallAlpha, 0.01, 0.99);

            if (cavity.Enclosure == AcousticEnclosure.OutdoorCourtyard)
            {
                aCeil = 0.99;
                aWall = SafeClamp(aWall + 0.55, 0.65, 0.98);
            }

            double alphaBar = SafeClamp((sFloor * aFloor + sFloor * aCeil + sWalls * aWall) / sTotal, 0.015, 0.985);
            double mAir = Iso9613AirAbsorptionM(2000.0, cavity.TemperatureC, cavity.RelativeHumidityPct);

            if (cavity.Enclosure is AcousticEnclosure.OpenPorch or AcousticEnclosure.Archway or AcousticEnclosure.MeditationHall)
            {
                return new DerivedReverbProfile
                {
                    VolumeM3 = vol,
                    SurfaceAreaM2 = sTotal,
                    MeanAbsorption = alphaBar,
                    AirAttenuationM = mAir,
                    DryGain = 1.0,
                    HfDampingHz = SafeClamp(0.42 * fs, 1000.0, 18000.0),
                    BypassDryZone = true
                };
            }

            double denom = -sTotal * Math.Log(1.0 - alphaBar) + 4.0 * mAir * vol;
            double rt60 = SafeClamp(denom > 1e-6 ? (0.161 * vol) / denom : 0.35, 0.08, 6.5);
            double roomConst = (sTotal * alphaBar) / (1.0 - alphaBar);
            double critDist = 0.141 * Math.Sqrt(1.6 * roomConst);
            double rList = SafeClamp(cavity.ListenerDistanceM, 0.6, 40.0);
            double revRatio = (rList * rList) / (critDist * critDist + rList * rList);
            double wet = SafeClamp(0.10 + 0.48 * revRatio, 0.04, 0.58);

            if (cavity.Enclosure == AcousticEnclosure.OutdoorCourtyard)
            {
                wet *= 0.28;
                rt60 = SafeClamp(rt60 * 0.45, 0.08, 0.85);
            }

            double[] dists = { 0.50 * wM, 0.62 * wM, 0.50 * lM, 0.68 * lM, 0.85 * hM, 1.15 * hM };
            double wR = Math.Sqrt(1.0 - aWall), fR = Math.Sqrt(1.0 - aFloor), cR = Math.Sqrt(1.0 - aCeil);
            double[] refls = { wR, wR, wR, wR, fR, cR };
            double[] pans = { -0.75, 0.75, -0.35, 0.35, 0.0, 0.12 };
            var taps = new EarlyReflectionTap[6];
            for (int i = 0; i < 6; i++)
            {
                double d = SafeClamp(dists[i], 1.2, 65.0);
                taps[i] = new EarlyReflectionTap
                {
                    DelaySec = d / SpeedOfSoundMs,
                    Gain = SafeClamp((refls[i] * Math.Exp(-0.5 * mAir * d)) / (1.0 + 0.25 * d), 0.01, 0.65),
                    Pan = pans[i]
                };
            }

            return new DerivedReverbProfile
            {
                VolumeM3 = vol,
                SurfaceAreaM2 = sTotal,
                MeanAbsorption = alphaBar,
                AirAttenuationM = mAir,
                Rt60Sec = rt60,
                RoomConstantM2 = roomConst,
                CriticalDistanceM = critDist,
                WetGain = wet,
                DryGain = Math.Sqrt(1.0 - 0.5 * wet * wet),
                PreDelaySec = SafeClamp(((2.0 * vol) / sTotal) / SpeedOfSoundMs, 0.004, 0.065),
                SchroederFeedback = SafeClamp(Math.Pow(10.0, (-3.0 * 0.037) / rt60), 0.12, MaxBiboFeedback),
                HfDampingHz = SafeClamp(11500.0 * Math.Exp(-18.0 * mAir) * (1.0 - 0.35 * alphaBar), 1400.0, 0.44 * fs),
                BypassDryZone = false,
                EarlyTaps = taps
            };
        }

        public void Configure(DerivedReverbProfile profile)
        {
            _bypassed = profile.BypassDryZone;
            _wetGain = (float)SafeClamp(profile.WetGain, 0.0, 0.85);
            _dryGain = (float)SafeClamp(profile.DryGain, 0.0, 1.0);
            float damp = (float)SafeClamp(Math.Exp((-2.0 * Math.PI * profile.HfDampingHz) / _sampleRateHz), 0.02, 0.94);
            double rt60 = SafeClamp(profile.Rt60Sec, 0.08, 6.5);

            for (int i = 0; i < 4; i++)
            {
                double tauL = _combsL[i].Buffer.Length / _sampleRateHz;
                double tauR = _combsR[i].Buffer.Length / _sampleRateHz;
                _combsL[i].Feedback = _bypassed ? 0f : (float)SafeClamp(Math.Pow(10.0, (-3.0 * tauL) / rt60), 0.0, MaxBiboFeedback);
                _combsR[i].Feedback = _bypassed ? 0f : (float)SafeClamp(Math.Pow(10.0, (-3.0 * tauR) / rt60), 0.0, MaxBiboFeedback);
                _combsL[i].Damp = damp;
                _combsR[i].Damp = damp;
            }
        }

        public void ProcessStereo(ReadOnlySpan<float> inL, ReadOnlySpan<float> inR, Span<float> outL, Span<float> outR)
        {
            int frames = Math.Min(Math.Min(inL.Length, inR.Length), Math.Min(outL.Length, outR.Length));
            if (_bypassed || _wetGain <= 1e-6f)
            {
                for (int n = 0; n < frames; n++)
                {
                    outL[n] = Sanitize(inL[n]);
                    outR[n] = Sanitize(inR[n]);
                }
                return;
            }
            for (int n = 0; n < frames; n++)
            {
                float xl = Sanitize(inL[n]);
                float xr = Sanitize(inR[n]);
                float feed = 0.25f * (xl + xr);
                float sumL = 0f, sumR = 0f;
                for (int i = 0; i < 4; i++)
                {
                    sumL += _combsL[i].Tick(feed);
                    sumR += _combsR[i].Tick(feed);
                }
                for (int i = 0; i < 2; i++)
                {
                    sumL = _allpassL[i].Tick(sumL);
                    sumR = _allpassR[i].Tick(sumR);
                }
                outL[n] = Sanitize(xl * _dryGain + sumL * _wetGain);
                outR[n] = Sanitize(xr * _dryGain + sumR * _wetGain);
            }
        }
    }
}

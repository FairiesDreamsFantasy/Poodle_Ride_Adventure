// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Psychoacoustics & YIN Pitch Tracker Kernel (C# 12)

using System;

namespace PoodleRideAdventure.System.Sound.NativeKernels.PsychoacousticsAndPitchTracker
{
    public readonly record struct PitchEstimate(double FrequencyHz, double Confidence, double Aperiodicity, bool Voiced);

    public sealed class MaskingProfile
    {
        public double[] BandPowerDb { get; } = new double[24];
        public double[] ThresholdDb { get; } = new double[24];
        public double[] SmrDb { get; } = new double[24];
        public double TotalLoudnessSone { get; set; }
    }

    public static class PsychoacousticsKernel
    {
        private static readonly double[] IsoFreq =
        {
            20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160,
            200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600,
            2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500
        };

        private static readonly double[] IsoAf =
        {
            0.532, 0.506, 0.480, 0.455, 0.432, 0.409, 0.387, 0.367, 0.349, 0.330,
            0.315, 0.301, 0.288, 0.276, 0.267, 0.259, 0.253, 0.250, 0.246, 0.244,
            0.243, 0.243, 0.243, 0.242, 0.242, 0.245, 0.254, 0.271, 0.301
        };

        private static readonly double[] IsoLu =
        {
            -31.6, -27.2, -23.0, -19.1, -15.9, -13.0, -10.3, -8.1, -6.2, -4.5,
            -3.1, -2.0, -1.1, -0.4, 0.0, 0.3, 0.5, 0.0, -2.7, -4.1,
            -1.0, 1.7, 2.5, 1.2, -2.1, -7.1, -11.2, -10.7, -3.1
        };

        private static readonly double[] IsoTf =
        {
            78.5, 68.7, 59.5, 51.1, 44.0, 37.5, 31.5, 26.5, 22.1, 17.9,
            14.4, 11.4, 8.6, 6.2, 4.4, 3.0, 2.2, 2.4, 3.5, 1.7,
            -1.3, -4.2, -6.0, -5.4, -1.5, 6.0, 12.6, 13.9, 12.3
        };

        private static readonly double[] BarkCentersHz =
        {
            50, 150, 250, 350, 450, 570, 700, 840,
            1000, 1170, 1370, 1600, 1850, 2150, 2500, 2900,
            3400, 4000, 4800, 5800, 7000, 8500, 10500, 13500
        };

        public static double HzToBark(double hz) =>
            (!double.IsFinite(hz) || hz <= 0.0) ? 0.0 : 13.0 * Math.Atan(0.00076 * hz) + 3.5 * Math.Atan(Math.Pow(hz / 7500.0, 2.0));

        public static double BarkToHz(double bark)
        {
            double b = Math.Clamp(double.IsFinite(bark) ? bark : 0.0, 0.0, 24.5);
            double hz = Math.Max(1.0, 600.0 * Math.Sinh(b / 6.0));
            for (int iter = 0; iter < 8; iter++)
            {
                double f = HzToBark(hz) - b;
                double u = hz / 7500.0;
                double df = 0.00988 / (1.0 + Math.Pow(0.00076 * hz, 2.0)) + (7.0 * u / 7500.0) / (1.0 + Math.Pow(u, 4.0));
                if (Math.Abs(df) < 1e-12) break;
                double next = hz - f / df;
                hz = next > 0.0 ? next : hz * 0.5;
            }
            return hz;
        }

        public static double HzToErbRate(double hz) =>
            (!double.IsFinite(hz) || hz <= 0.0) ? 0.0 : 21.4 * Math.Log10(1.0 + 0.00437 * hz);

        public static double ErbRateToHz(double erb) =>
            (Math.Pow(10.0, Math.Clamp(double.IsFinite(erb) ? erb : 0.0, 0.0, 45.0) / 21.4) - 1.0) / 0.00437;

        public static double ErbBandwidthHz(double hz) =>
            24.7 * (0.00437 * (double.IsFinite(hz) && hz > 0.0 ? hz : 0.0) + 1.0);

        public static double HzToMel(double hz) =>
            (!double.IsFinite(hz) || hz <= 0.0) ? 0.0 : 2595.0 * Math.Log10(1.0 + hz / 700.0);

        public static double MelToHz(double mel) =>
            700.0 * (Math.Pow(10.0, (double.IsFinite(mel) && mel > 0.0 ? mel : 0.0) / 2595.0) - 1.0);

        private static double IsoAtIndex(int idx, double phon)
        {
            double af = IsoAf[idx], lu = IsoLu[idx], tf = IsoTf[idx];
            double ln = Math.Clamp(phon, 0.0, 90.0);
            double bf = 4.47e-3 * (Math.Pow(10.0, 0.025 * ln) - 1.15)
                      + Math.Pow(0.4 * Math.Pow(10.0, ((tf + lu) / 10.0) - 9.0), af);
            return (10.0 / af) * Math.Log10(Math.Max(1e-12, bf)) - lu + 94.0;
        }

        public static double Iso226SplForPhon(double freqHz, double phon)
        {
            double f = Math.Clamp(double.IsFinite(freqHz) ? freqHz : 1000.0, IsoFreq[0], IsoFreq[^1]);
            int lo = 0;
            for (int i = 0; i < IsoFreq.Length - 1; i++)
                if (f >= IsoFreq[i] && f <= IsoFreq[i + 1]) { lo = i; break; }
            double l0 = Math.Log(IsoFreq[lo]), l1 = Math.Log(IsoFreq[lo + 1]);
            double t = l1 > l0 ? (Math.Log(f) - l0) / (l1 - l0) : 0.0;
            double s0 = IsoAtIndex(lo, phon), s1 = IsoAtIndex(lo + 1, phon);
            return s0 + (s1 - s0) * t;
        }

        public static double Iso226EqualLoudnessGainDb(double freqHz, double refPhon) =>
            Iso226SplForPhon(1000.0, refPhon) - Iso226SplForPhon(freqHz, refPhon);

        public static double PhonToSone(double phon)
        {
            double p = Math.Clamp(double.IsFinite(phon) ? phon : 0.0, 0.0, 120.0);
            return p >= 40.0 ? Math.Pow(2.0, (p - 40.0) / 10.0) : Math.Pow(p / 40.0, 2.642);
        }

        public static double SoneToPhon(double sone) =>
            (!double.IsFinite(sone) || sone <= 0.0) ? 0.0 :
            (sone >= 1.0 ? 40.0 + 10.0 * Math.Log2(sone) : 40.0 * Math.Pow(sone, 1.0 / 2.642));

        public static double SchroederSpreadingDb(double dzBark)
        {
            double dz = Math.Clamp(double.IsFinite(dzBark) ? dzBark : 0.0, -24.0, 24.0) + 0.474;
            return 15.81 + 7.5 * dz - 17.5 * Math.Sqrt(1.0 + dz * dz);
        }

        public static MaskingProfile ComputeBarkMasking(double[] bandEnergyLinear, double absoluteOffsetDb)
        {
            var profile = new MaskingProfile();
            double[] spread = new double[24];
            for (int i = 0; i < 24; i++)
            {
                double e = i < bandEnergyLinear.Length && double.IsFinite(bandEnergyLinear[i]) && bandEnergyLinear[i] > 1e-18
                    ? bandEnergyLinear[i] : 1e-18;
                profile.BandPowerDb[i] = 10.0 * Math.Log10(e) + absoluteOffsetDb;
            }
            for (int j = 0; j < 24; j++)
            {
                double ej = j < bandEnergyLinear.Length && double.IsFinite(bandEnergyLinear[j]) && bandEnergyLinear[j] > 0.0
                    ? bandEnergyLinear[j] : 0.0;
                for (int i = 0; i < 24; i++)
                    spread[i] += ej * Math.Pow(10.0, SchroederSpreadingDb(i - j) / 10.0);
            }
            double soneSum = 0.0;
            for (int i = 0; i < 24; i++)
            {
                double maskDb = 10.0 * Math.Log10(Math.Max(1e-18, spread[i])) + absoluteOffsetDb - 14.5;
                double absThr = Iso226SplForPhon(BarkCentersHz[i], 3.0);
                double thr = Math.Max(maskDb, absThr);
                profile.ThresholdDb[i] = thr;
                profile.SmrDb[i] = profile.BandPowerDb[i] - thr;
                double excess = profile.BandPowerDb[i] - absThr;
                if (excess > 0.0) soneSum += PhonToSone(Math.Clamp(excess, 0.0, 90.0)) / 24.0;
            }
            profile.TotalLoudnessSone = soneSum;
            return profile;
        }

        public static PitchEstimate EstimatePitchYin(double[] samples, double sampleRate,
                                                     double minHz = 60.0, double maxHz = 1200.0, double threshold = 0.15)
        {
            if (samples is null || samples.Length < 64) return new PitchEstimate(0.0, 0.0, 1.0, false);
            double sr = Math.Clamp(sampleRate, 8000.0, 192000.0);
            double fLo = Math.Clamp(minHz, 30.0, sr * 0.25);
            double fHi = Math.Clamp(maxHz, fLo + 10.0, sr * 0.45);
            double thr = Math.Clamp(threshold, 0.02, 0.50);

            int half = samples.Length / 2;
            int tauMin = Math.Max(2, (int)Math.Floor(sr / fHi));
            int tauMax = Math.Min(half - 1, (int)Math.Ceiling(sr / fLo));
            if (tauMin >= tauMax) return new PitchEstimate(0.0, 0.0, 1.0, false);

            double[] cmnd = new double[tauMax + 1];
            cmnd[0] = 1.0;
            double runningSum = 0.0;
            for (int tau = 1; tau <= tauMax; tau++)
            {
                double s = 0.0;
                for (int j = 0; j < half; j++)
                {
                    double d = samples[j] - samples[j + tau];
                    s += d * d;
                }
                runningSum += s;
                cmnd[tau] = runningSum > 1e-18 ? s * tau / runningSum : 1.0;
            }

            int bestTau = 0;
            bool voiced = false;
            for (int tau = tauMin; tau <= tauMax; tau++)
            {
                if (cmnd[tau] < thr)
                {
                    while (tau + 1 <= tauMax && cmnd[tau + 1] < cmnd[tau]) tau++;
                    bestTau = tau;
                    voiced = true;
                    break;
                }
            }
            if (bestTau == 0)
            {
                double minVal = 2.0;
                for (int tau = tauMin; tau <= tauMax; tau++)
                    if (cmnd[tau] < minVal) { minVal = cmnd[tau]; bestTau = tau; }
                voiced = minVal < thr * 1.5;
            }

            double refined = bestTau;
            if (bestTau > tauMin && bestTau < tauMax)
            {
                double denom = 2.0 * (2.0 * cmnd[bestTau] - cmnd[bestTau + 1] - cmnd[bestTau - 1]);
                if (Math.Abs(denom) > 1e-12)
                {
                    double shift = (cmnd[bestTau - 1] - cmnd[bestTau + 1]) / denom;
                    if (Math.Abs(shift) <= 0.5) refined += shift;
                }
            }
            double aper = Math.Clamp(cmnd[bestTau], 0.0, 1.0);
            return new PitchEstimate(refined > 0.0 ? sr / refined : 0.0, 1.0 - aper, aper, voiced);
        }
    }
}

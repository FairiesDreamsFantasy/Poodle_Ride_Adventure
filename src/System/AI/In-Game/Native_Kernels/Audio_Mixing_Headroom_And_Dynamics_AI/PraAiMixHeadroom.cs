// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (C# 12)

using System;

namespace PoodleRideAdventure.SystemAI.AudioMixingHeadroom
{
    public enum BusId
    {
        TtsSpeech = 0,
        CraftedVocal = 1,
        FoleyLanding = 2,
        AmbientReverb = 3,
        BabylonianRaw = 4
    }

    public readonly record struct MixFrameReport(
        double[] BusInputRms,
        double[] BusGainOut,
        double CraftedReverbSend,
        double BabylonianReverbSend,
        double SummedPeakLinear,
        double LimiterGainReductionDb,
        double MomentaryLufs,
        double CrestFactorDb,
        bool BabylonianIsolated);

    public sealed class HeadroomDynamicsEngine
    {
        public const int BusCount = 5;
        public const double CeilingDbfs = -1.0;
        public const double AbigayYipGain = 0.5125;
        public const double PettingGainPrimary = 1.040;
        public const double PettingGainAbigail = 1.050;

        private readonly double _thresholdDb;
        private readonly double _ceilingDb;
        private readonly double _ratio;
        private readonly double _kneeWidthDb;
        private readonly double _attackMs;
        private readonly double _releaseMs;
        private readonly double _sampleRateHz;
        private double _envLinear;

        public HeadroomDynamicsEngine(
            double thresholdDb = -3.0,
            double ceilingDb = CeilingDbfs,
            double ratio = 12.0,
            double kneeWidthDb = 4.0,
            double attackMs = 0.5,
            double releaseMs = 65.0,
            double sampleRateHz = 48000.0)
        {
            _thresholdDb = thresholdDb;
            _ceilingDb = ceilingDb;
            _ratio = Math.Max(1.0, ratio);
            _kneeWidthDb = Math.Max(0.0, kneeWidthDb);
            _attackMs = Math.Max(0.05, attackMs);
            _releaseMs = Math.Max(1.0, releaseMs);
            _sampleRateHz = sampleRateHz < 8000.0 ? 48000.0 : sampleRateHz;
        }

        public static double LinearToDb(double linear)
        {
            double mag = Math.Abs(linear);
            return mag < 1e-12 ? -240.0 : 20.0 * Math.Log10(mag);
        }

        public static double DbToLinear(double db) => db <= -240.0 ? 0.0 : Math.Pow(10.0, db / 20.0);

        public static double SoftKneeGainDb(double inputDb, double thresholdDb, double ratio, double kneeWidthDb)
        {
            double safeRatio = Math.Max(1.0, ratio);
            double safeKnee = Math.Max(0.0, kneeWidthDb);
            double overshoot = inputDb - thresholdDb;
            double halfKnee = 0.5 * safeKnee;
            if (2.0 * overshoot <= -safeKnee) return 0.0;
            if (2.0 * Math.Abs(overshoot) < safeKnee && safeKnee > 1e-9)
            {
                double term = overshoot + halfKnee;
                return ((1.0 / safeRatio) - 1.0) * (term * term) / (2.0 * safeKnee);
            }
            return (thresholdDb + overshoot / safeRatio) - inputDb;
        }

        public double ProcessSample(double sample)
        {
            double absIn = Math.Abs(sample);
            double aCoeff = Math.Exp(-1000.0 / (_attackMs * _sampleRateHz));
            double rCoeff = Math.Exp(-1000.0 / (_releaseMs * _sampleRateHz));
            _envLinear = absIn > _envLinear
                ? aCoeff * _envLinear + (1.0 - aCoeff) * absIn
                : rCoeff * _envLinear + (1.0 - rCoeff) * absIn;
            double grDb = SoftKneeGainDb(LinearToDb(_envLinear), _thresholdDb, _ratio, _kneeWidthDb);
            double outVal = sample * DbToLinear(grDb);
            double ceilLin = DbToLinear(_ceilingDb);
            return Math.Clamp(outVal, -ceilLin, ceilLin);
        }

        public static double MomentaryLufs(ReadOnlySpan<double> samples)
        {
            if (samples.IsEmpty) return -70.0;
            double sumSq = 0.0;
            foreach (double s in samples) sumSq += s * s;
            double meanSq = sumSq / samples.Length;
            if (meanSq <= 1e-12) return -70.0;
            return Math.Clamp(-0.691 + 10.0 * Math.Log10(meanSq), -70.0, 0.0);
        }

        public static double CrestFactorDb(ReadOnlySpan<double> samples)
        {
            if (samples.IsEmpty) return 0.0;
            double peak = 0.0, sumSq = 0.0;
            foreach (double s in samples)
            {
                double a = Math.Abs(s);
                if (a > peak) peak = a;
                sumSq += a * a;
            }
            double rms = Math.Sqrt(sumSq / samples.Length);
            return (rms <= 1e-12 || peak <= 1e-12) ? 0.0 : 20.0 * Math.Log10(peak / rms);
        }

        public static double BusDuckGain(BusId bus, double ttsActivity, double vocalActivity, double foleyActivity)
        {
            double tts = Math.Clamp(ttsActivity, 0.0, 1.0);
            double voc = Math.Clamp(vocalActivity, 0.0, 1.0);
            double fol = Math.Clamp(foleyActivity, 0.0, 1.0);
            return bus switch
            {
                BusId.TtsSpeech => 1.0,
                BusId.CraftedVocal => DbToLinear(-3.0 * tts),
                BusId.FoleyLanding => DbToLinear(-7.0 * tts - 2.5 * voc),
                BusId.AmbientReverb => DbToLinear(-10.0 * tts - 4.0 * voc - 1.5 * fol),
                BusId.BabylonianRaw => DbToLinear(-12.0 * tts - 3.0 * voc),
                _ => 0.0
            };
        }

        public MixFrameReport EvaluateMixFrame(double[] busRms, bool activeCharIsBabylonian, double requestedReverbSend)
        {
            var inputs = new double[BusCount];
            var gains = new double[BusCount];
            double ttsAct = Math.Clamp((busRms.Length > 0 ? busRms[0] : 0.0) * 2.5, 0.0, 1.0);
            double vocAct = Math.Clamp((busRms.Length > 1 ? busRms[1] : 0.0) * 2.0, 0.0, 1.0);
            double folAct = Math.Clamp((busRms.Length > 2 ? busRms[2] : 0.0) * 2.0, 0.0, 1.0);

            double energySum = 0.0, peakSum = 0.0;
            for (int b = 0; b < BusCount; b++)
            {
                double rms = b < busRms.Length ? Math.Max(0.0, busRms[b]) : 0.0;
                inputs[b] = rms;
                double g = BusDuckGain((BusId)b, ttsAct, vocAct, folAct);
                if (b == (int)BusId.BabylonianRaw && !activeCharIsBabylonian) g = 0.0;
                if (b == (int)BusId.CraftedVocal && activeCharIsBabylonian) g = 0.0;
                gains[b] = g;
                double scaled = rms * g;
                energySum += scaled * scaled;
                peakSum += scaled * 1.4142135623730951;
            }
            double craftedSend = activeCharIsBabylonian ? 0.0 : Math.Clamp(requestedReverbSend, 0.0, 1.0);
            double rmsTotal = Math.Sqrt(energySum);
            double lufs = energySum > 1e-12 ? Math.Clamp(-0.691 + 10.0 * Math.Log10(energySum), -70.0, 0.0) : -70.0;
            double crest = (rmsTotal > 1e-12 && peakSum > 1e-12) ? 20.0 * Math.Log10(peakSum / rmsTotal) : 0.0;
            double grDb = SoftKneeGainDb(LinearToDb(peakSum), _thresholdDb, _ratio, _kneeWidthDb);
            double limitedPeak = ProcessSample(peakSum);
            return new MixFrameReport(inputs, gains, craftedSend, 0.0, limitedPeak, grDb, lufs, crest, true);
        }
    }
}

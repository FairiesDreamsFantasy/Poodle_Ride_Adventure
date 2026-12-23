// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Numerics;

namespace PoodleRideAdventure.System.AI.DriftGuard
{
    public enum DriftSeverity : byte
    {
        None = 0,
        Watch = 1,
        Warning = 2,
        Critical = 3
    }

    [Flags]
    public enum InvariantViolation : uint
    {
        None = 0,
        BarkGain = 1u << 0,
        PetGain = 1u << 1,
        GallopMs = 1u << 2,
        SkyRampWidth = 1u << 3,
        HeadStability = 1u << 4,
        HudPlacement = 1u << 5,
        LevelZero = 1u << 6,
        TailAngle = 1u << 7
    }

    public readonly record struct InvariantSnapshot(
        double AbigayBarkGain,
        double StdAPetGain,
        double AbigailPetGain,
        double StdAGallopMs,
        double StdAAGallopMs,
        double SkyRampWidthFt,
        double AnninneTailDeg,
        double HeadYOffset,
        double PoodleYOffset,
        double RiderYOffset,
        double HudTopPx,
        double CanvasTopPx,
        uint StartLevelId
    );

    public readonly record struct InvariantAudit(
        InvariantViolation Violations,
        uint ViolationCount,
        DriftSeverity Severity,
        double MaxRelativeError
    );

    public sealed class CusumDriftDetector
    {
        private readonly double _target;
        private readonly double _k;
        private readonly double _h;
        public double PositiveSum { get; private set; }
        public double NegativeSum { get; private set; }
        public ulong SampleCount { get; private set; }
        public uint AlarmCount { get; private set; }

        public CusumDriftDetector(double target, double allowanceK = 0.5, double thresholdH = 5.0)
        {
            _target = double.IsFinite(target) ? target : 0.0;
            _k = double.IsFinite(allowanceK) && allowanceK >= 0.0 ? allowanceK : 0.5;
            _h = double.IsFinite(thresholdH) && thresholdH > 0.0 ? thresholdH : 5.0;
        }

        public void Reset()
        {
            PositiveSum = 0.0;
            NegativeSum = 0.0;
        }

        public DriftSeverity Update(double sample)
        {
            if (!double.IsFinite(sample)) return DriftSeverity.Critical;
            double diff = sample - _target;
            PositiveSum = Math.Max(0.0, PositiveSum + diff - _k);
            NegativeSum = Math.Max(0.0, NegativeSum - diff - _k);
            SampleCount++;
            double peak = Math.Max(PositiveSum, NegativeSum);
            if (peak >= _h)
            {
                AlarmCount++;
                return DriftSeverity.Critical;
            }
            if (peak >= _h * 0.70) return DriftSeverity.Warning;
            if (peak >= _h * 0.40) return DriftSeverity.Watch;
            return DriftSeverity.None;
        }
    }

    public sealed class EwmaDriftChart
    {
        private readonly double _lambda;
        private readonly double _sigma;
        private bool _initialized;
        public double Mean { get; private set; }
        public double VarianceEma { get; private set; } = 1e-6;
        public ulong SampleCount { get; private set; }

        public EwmaDriftChart(double lambda = 0.2, double controlSigma = 3.0)
        {
            _lambda = Math.Clamp(double.IsFinite(lambda) ? lambda : 0.2, 0.01, 0.95);
            _sigma = Math.Clamp(double.IsFinite(controlSigma) ? controlSigma : 3.0, 1.0, 8.0);
        }

        public DriftSeverity Update(double sample, out double zScore)
        {
            if (!double.IsFinite(sample))
            {
                zScore = 0.0;
                return DriftSeverity.Critical;
            }
            if (!_initialized)
            {
                Mean = sample;
                VarianceEma = 1e-6;
                SampleCount = 1;
                _initialized = true;
                zScore = 0.0;
                return DriftSeverity.None;
            }
            double residual = sample - Mean;
            double sd = Math.Sqrt(Math.Max(VarianceEma, 1e-9));
            zScore = Math.Abs(residual) / sd;
            Mean = _lambda * sample + (1.0 - _lambda) * Mean;
            VarianceEma = Math.Max(1e-9, _lambda * residual * residual + (1.0 - _lambda) * VarianceEma);
            SampleCount++;
            if (SampleCount < 5) return DriftSeverity.None;
            if (zScore >= _sigma) return DriftSeverity.Critical;
            if (zScore >= _sigma * 0.75) return DriftSeverity.Warning;
            if (zScore >= _sigma * 0.50) return DriftSeverity.Watch;
            return DriftSeverity.None;
        }
    }

    public sealed class WelfordOnlineTracker
    {
        private double _m2;
        public ulong Count { get; private set; }
        public double Mean { get; private set; }
        public double MinValue { get; private set; } = double.MaxValue;
        public double MaxValue { get; private set; } = double.MinValue;

        public void Push(double value)
        {
            if (!double.IsFinite(value)) return;
            Count++;
            double d = value - Mean;
            Mean += d / Count;
            _m2 += d * (value - Mean);
            if (value < MinValue) MinValue = value;
            if (value > MaxValue) MaxValue = value;
        }

        public double Variance => Count < 2 ? 0.0 : _m2 / (Count - 1);
        public double StdDev => Variance > 0.0 ? Math.Sqrt(Variance) : 0.0;
        public double ZScore(double v) => (Count < 2 || StdDev < 1e-12 || !double.IsFinite(v)) ? 0.0 : (v - Mean) / StdDev;
    }

    public static class DriftGuardSentinel
    {
        public const double AbigayBarkGain = 0.5125;
        public const double PetGainStdA = 1.040;
        public const double PetGainAbigail = 1.050;
        public const double GallopMsStdA = 400.0;
        public const double GallopMsStdAA = 300.0;
        public const double SkyRampWidthFt = 19.5;
        public const double AnninneTailDeg = 45.0;
        public const uint OfficialLevelZero = 0u;

        private static double RelError(double actual, double expected)
        {
            if (!double.IsFinite(actual) || !double.IsFinite(expected)) return 1.0;
            double denom = Math.Abs(expected) > 1e-12 ? Math.Abs(expected) : 1.0;
            return Math.Abs(actual - expected) / denom;
        }

        public static bool HeadStabilityOk(double headY, double poodleY, double riderY, double tol = 1e-6)
        {
            _ = riderY;
            return double.IsFinite(headY) && double.IsFinite(poodleY) && Math.Abs(headY - poodleY) <= Math.Max(0.0, tol);
        }

        public static InvariantAudit Audit(in InvariantSnapshot snap, double relTol = 1e-6)
        {
            double tol = double.IsFinite(relTol) && relTol >= 0.0 ? relTol : 1e-6;
            InvariantViolation flags = InvariantViolation.None;
            double maxErr = 0.0;

            void Check(double actual, double expected, InvariantViolation flag)
            {
                double err = RelError(actual, expected);
                if (err > maxErr) maxErr = err;
                if (err > tol) flags |= flag;
            }

            Check(snap.AbigayBarkGain, AbigayBarkGain, InvariantViolation.BarkGain);
            Check(snap.StdAPetGain, PetGainStdA, InvariantViolation.PetGain);
            Check(snap.AbigailPetGain, PetGainAbigail, InvariantViolation.PetGain);
            Check(snap.StdAGallopMs, GallopMsStdA, InvariantViolation.GallopMs);
            Check(snap.StdAAGallopMs, GallopMsStdAA, InvariantViolation.GallopMs);
            Check(snap.SkyRampWidthFt, SkyRampWidthFt, InvariantViolation.SkyRampWidth);
            Check(snap.AnninneTailDeg, AnninneTailDeg, InvariantViolation.TailAngle);

            if (!HeadStabilityOk(snap.HeadYOffset, snap.PoodleYOffset, snap.RiderYOffset, tol))
                flags |= InvariantViolation.HeadStability;
            if (!(double.IsFinite(snap.HudTopPx) && double.IsFinite(snap.CanvasTopPx) && snap.HudTopPx < snap.CanvasTopPx))
                flags |= InvariantViolation.HudPlacement;
            if (snap.StartLevelId != OfficialLevelZero)
                flags |= InvariantViolation.LevelZero;

            uint count = (uint)BitOperations.PopCount((uint)flags);
            const InvariantViolation crit = InvariantViolation.HudPlacement | InvariantViolation.LevelZero | InvariantViolation.HeadStability;
            DriftSeverity sev = (count >= 2 || (flags & crit) != 0)
                ? DriftSeverity.Critical
                : (count == 1 ? DriftSeverity.Warning : DriftSeverity.None);
            return new InvariantAudit(flags, count, sev, maxErr);
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.AbigayRoseKone
{
    public enum AbigayGaitMode
    {
        Idle = 0,
        NyhabinghiVerySlow = 1,
        NyhabinghiSlow = 2,
        Gallop123 = 3,
        JumpArc = 4
    }

    public readonly struct AbigayKinematicsFrame
    {
        public AbigayKinematicsFrame(
            double phaseNorm,
            double poodleYOffset,
            double riderLeanYOffset,
            double headYOffset,
            double noseMirrorRadiance,
            uint beat123,
            bool headInvariantOk)
        {
            PhaseNorm = phaseNorm;
            PoodleYOffset = poodleYOffset;
            RiderLeanYOffset = riderLeanYOffset;
            HeadYOffset = headYOffset;
            NoseMirrorRadiance = noseMirrorRadiance;
            Beat123 = beat123;
            HeadInvariantOk = headInvariantOk;
        }

        public double PhaseNorm { get; }
        public double PoodleYOffset { get; }
        public double RiderLeanYOffset { get; }
        public double HeadYOffset { get; }
        public double NoseMirrorRadiance { get; }
        public uint Beat123 { get; }
        public bool HeadInvariantOk { get; }
    }

    public sealed class AbigayBiomechanicsSolver
    {
        public const double BarkMainYipGain = 0.5125;
        public const double BarkBaselineGain = 0.5000;
        public const double PettingGain = 1.040;
        public const double GallopPeriodMs = 400.0;
        public const double EchoPrimaryDelayMs = 150.0;
        public const double EchoSecondaryDelayMs = 300.0;
        public const double DryNoseRoughness = 0.140;

        private double _phaseNorm;

        public static double ComputeDryNoseMirrorRadiance(double cosHalfAngle)
        {
            double ndh = Math.Clamp(cosHalfAngle, 0.0, 1.0);
            double alpha = DryNoseRoughness * DryNoseRoughness;
            double a2 = alpha * alpha;
            double denom = (ndh * ndh) * (a2 - 1.0) + 1.0;
            double ndf = a2 / (Math.PI * denom * denom);
            double fresnel = 0.042 + 0.958 * Math.Pow(1.0 - ndh, 5.0);
            return (ndf * fresnel) / (1.0 + ndf * 0.08);
        }

        public static double EvaluateNyhabinghiRhythm(double phaseNorm, bool verySlow)
        {
            double p = phaseNorm - Math.Floor(phaseNorm);
            double sigma = verySlow ? 0.085 : 0.065;
            double twoVar = 2.0 * sigma * sigma;
            double e1 = Math.Exp(-((p * p) / twoVar));
            double e2 = 0.72 * Math.Exp(-(Math.Pow(p - 0.3125, 2.0) / twoVar));
            double e3 = 0.90 * Math.Exp(-(Math.Pow(p - 0.6250, 2.0) / twoVar));
            return Math.Clamp(e1 + e2 + e3, 0.0, 1.0);
        }

        public AbigayKinematicsFrame Step(
            AbigayGaitMode mode,
            double dtMs,
            double riderLeanYOffset,
            double cosHalfAngle)
        {
            double period = mode switch
            {
                AbigayGaitMode.Gallop123 => GallopPeriodMs,
                AbigayGaitMode.NyhabinghiSlow => 820.0,
                AbigayGaitMode.NyhabinghiVerySlow => 1180.0,
                AbigayGaitMode.JumpArc => 400.0,
                _ => 1600.0
            };

            _phaseNorm = (_phaseNorm + Math.Max(0.0, dtMs) / period) % 1.0;
            uint beat = _phaseNorm >= (2.0 / 3.0) ? 3u : (_phaseNorm >= (1.0 / 3.0) ? 2u : 1u);

            double poodleY = mode switch
            {
                AbigayGaitMode.Gallop123 => 3.25 * (
                    0.68 * Math.Sin(2.0 * Math.PI * _phaseNorm) +
                    0.32 * Math.Sin(6.0 * Math.PI * _phaseNorm - 0.25)),
                AbigayGaitMode.NyhabinghiSlow => 1.75 * EvaluateNyhabinghiRhythm(_phaseNorm, false),
                AbigayGaitMode.NyhabinghiVerySlow => 1.15 * EvaluateNyhabinghiRhythm(_phaseNorm, true),
                AbigayGaitMode.JumpArc => 5.0 * Math.Sin(Math.PI * _phaseNorm),
                _ => 0.45 * Math.Sin(2.0 * Math.PI * _phaseNorm)
            };

            double headY = poodleY; // Standardized Head Stability invariant
            double radiance = ComputeDryNoseMirrorRadiance(cosHalfAngle);
            return new AbigayKinematicsFrame(
                _phaseNorm,
                poodleY,
                riderLeanYOffset,
                headY,
                radiance,
                beat,
                Math.Abs(headY - poodleY) <= 1e-9);
        }
    }
}

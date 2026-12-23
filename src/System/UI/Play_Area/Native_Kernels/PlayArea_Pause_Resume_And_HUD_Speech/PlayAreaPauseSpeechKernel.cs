// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.System.PlayAreaPauseSpeech
{
    public readonly record struct PraUiPaPrsMetrics(
        double PrimaryScore,
        double DampedResponse,
        double NormalizedMargin,
        uint SignatureHash,
        bool Compliant
    );

    public static class PlayAreaPauseSpeechKernel
    {
        public const double ConstPrimary = 120.0;
        public const double ConstDenominator = 1.0;
        public const double ConstMarginBias = 1.05;

        private static uint FnvStep(uint h, uint v)
        {
            h ^= (v & 0xFFu);
            h *= 16777619u;
            h ^= ((v >> 8) & 0xFFu);
            h *= 16777619u;
            return h;
        }

        public static PraUiPaPrsMetrics Evaluate(double alpha, double beta, double gamma)
        {
            double a = double.IsFinite(alpha) ? Math.Abs(alpha) : 0.0;
            double b = double.IsFinite(beta) ? Math.Abs(beta) : 0.0;
            double g = double.IsFinite(gamma) ? Math.Abs(gamma) : 0.0;
            double denom = ConstDenominator > 1e-9 ? ConstDenominator : 1.0;
            double primary = (a * 0.6180339887 + b * 0.3819660113 + ConstPrimary) / denom;
            double damped = primary / (1.0 + Math.Exp(-0.15 * (g + 1.0)));
            double margin = (a + b + ConstMarginBias) / (Math.Abs(ConstPrimary) + Math.Abs(ConstMarginBias) + 1.0);
            uint hash = FnvStep(2166136261u, (uint)Math.Round(primary * 100.0));
            hash = FnvStep(hash, (uint)Math.Round(damped * 100.0));
            return new PraUiPaPrsMetrics(primary, damped, margin, hash, double.IsFinite(primary) && primary >= 0.0);
        }

        public static bool VerifyInvariants()
        {
            var m = Evaluate(120.0, 1.0, 1.05);
            return m.Compliant && m.SignatureHash != 0u;
        }
    }
}

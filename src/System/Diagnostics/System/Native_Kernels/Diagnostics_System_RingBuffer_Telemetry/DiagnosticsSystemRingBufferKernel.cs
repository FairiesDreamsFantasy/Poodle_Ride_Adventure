// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRide.System.DiagnosticsSystemRingBufferKernel
{
    public readonly record struct PraDgnSysMetrics(
        double PrimaryScore,
        double DampedResponse,
        double NormalizedMargin,
        uint SignatureHash,
        bool Compliant
    );

    public static class DiagnosticsSystemRingBufferKernel
    {
        public const double ConstPrimary = 2000.0;
        public const double ConstDenominator = 16.6667;
        public const double ConstMarginBias = 4.0;

        private static uint FnvStep(uint h, uint v)
        {
            h ^= (v & 0xFFu);
            h *= 16777619u;
            h ^= ((v >> 8) & 0xFFu);
            h *= 16777619u;
            return h;
        }

        public static PraDgnSysMetrics Evaluate(double alpha, double beta, double gamma)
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
            return new PraDgnSysMetrics(primary, damped, margin, hash, double.IsFinite(primary) && primary >= 0.0);
        }

        public static bool VerifyInvariants()
        {
            var m = Evaluate(ConstPrimary, ConstDenominator, ConstMarginBias);
            return m.Compliant && m.SignatureHash != 0u;
        }
    }
}

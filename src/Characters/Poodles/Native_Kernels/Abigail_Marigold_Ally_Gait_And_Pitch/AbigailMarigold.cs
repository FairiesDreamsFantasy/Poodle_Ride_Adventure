// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.AbigailMarigold
{
    public sealed class AbigailMarigoldSolver
    {
        public const double PettingGain = 1.050;
        public const double GallopPeriodMs = 300.0;
        public const double EchoPrimaryMs = 150.0;
        public const double EchoSecondaryMs = 300.0;
        public const double SlenderHeadAspect = 0.72;
        public const double BarkPitchHz = 715.0;

        private double _phaseNorm;

        public (double PoodleY, double HeadY, double CoatShade, double NoseShine, uint Beat123) Step(
            double dtMs,
            double riderLeanY,
            double lightDotN,
            double cosViewAngle,
            bool galloping)
        {
            _ = riderLeanY;
            double period = galloping ? GallopPeriodMs : 1120.0;
            _phaseNorm = (_phaseNorm + Math.Max(0.0, dtMs) / period) % 1.0;
            uint beat = _phaseNorm >= (2.0 / 3.0) ? 3u : (_phaseNorm >= (1.0 / 3.0) ? 2u : 1u);
            double poodleY = galloping
                ? 3.05 * (0.65 * Math.Sin(2.0 * Math.PI * _phaseNorm) + 0.35 * Math.Sin(6.0 * Math.PI * _phaseNorm - 0.15))
                : 0.40 * Math.Sin(2.0 * Math.PI * _phaseNorm);

            double nl = Math.Clamp(lightDotN, 0.0, 1.0);
            double shade = Math.Clamp(0.874 * Math.Pow(0.5 * nl + 0.5, 2.0), 0.18, 1.0);
            double ndh = Math.Clamp(cosViewAngle, 0.0, 1.0);
            return (poodleY, poodleY, shade, 0.044 + 0.956 * Math.Pow(ndh, 28.0), beat);
        }
    }
}

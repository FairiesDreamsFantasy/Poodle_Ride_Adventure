// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.AnninneAmelia
{
    public sealed class AnninneCraftSolver
    {
        public const double TailStanceDegrees = 45.0;
        public const double PettingGain = 1.040;
        public const double GallopPeriodMs = 400.0;
        public const double EchoPrimaryMs = 120.0;
        public const double EchoSecondaryMs = 250.0;
        public const uint PawPadHex = 0xB83A14u;
        public const uint ShinyTanSkinHex = 0xD2A072u;

        private double _phaseNorm;

        public (
            double PoodleYOffset,
            double HeadYOffset,
            double TailAngleDeg,
            double WavyHairDisplacement,
            double NoseMirrorRadiance,
            uint Beat123
        ) Step(double dtMs, double riderLeanY, double windVelocity, double cosHalfAngle, bool galloping)
        {
            _ = riderLeanY; // Head remains decoupled from rider lean
            double period = galloping ? GallopPeriodMs : 1200.0;
            _phaseNorm = (_phaseNorm + Math.Max(0.0, dtMs) / period) % 1.0;
            uint beat = _phaseNorm >= (2.0 / 3.0) ? 3u : (_phaseNorm >= (1.0 / 3.0) ? 2u : 1u);

            double poodleY = galloping
                ? 3.15 * (0.70 * Math.Sin(2.0 * Math.PI * _phaseNorm) + 0.30 * Math.Sin(6.0 * Math.PI * _phaseNorm))
                : 0.42 * Math.Sin(2.0 * Math.PI * _phaseNorm);

            double phaseRad = 2.0 * Math.PI * _phaseNorm;
            double hairWave = 0.6084 * (0.45 + 0.12 * Math.Abs(windVelocity))
                * (Math.Sin(3.9 * Math.PI - phaseRad) + 0.48 * Math.Sin(7.8 * Math.PI - 1.4 * phaseRad + 0.35));

            double ndh = Math.Clamp(cosHalfAngle, 0.0, 1.0);
            double noseShine = 0.045 + 0.955 * Math.Pow(ndh, 28.0);
            return (poodleY, poodleY, TailStanceDegrees, hairWave, noseShine, beat);
        }
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.Petting
{
    public enum CraftedPetProfile { Unknown = 0, Abigay = 1, AnninneAmelia = 2, Dymond = 3, Abigail = 4 }

    public sealed class PettingTactileSolver
    {
        public const double GainStdA = 1.040;
        public const double GainAbigail = 1.050;

        private readonly double _targetGain;
        private double _dispMm;
        private double _velMmS;
        private double _affection;

        public PettingTactileSolver(CraftedPetProfile id) => _targetGain = id switch
        {
            CraftedPetProfile.Abigay or CraftedPetProfile.AnninneAmelia or CraftedPetProfile.Dymond => GainStdA,
            CraftedPetProfile.Abigail => GainAbigail,
            _ => 0.0
        };

        public (double FrictionRms, double CurlCompressionMm, double Affection) Step(
            double palmPressureN, double strokeSpeedMps, double dtSec)
        {
            if (_targetGain <= 0.0 || dtSec <= 0.0) return (0.0, 0.0, 0.0);
            double dt = Math.Clamp(dtSec, 1e-6, 0.05);
            double p = Math.Clamp(palmPressureN, 0.0, 45.0);
            double v = Math.Clamp(Math.Abs(strokeSpeedMps), 0.0, 2.5);
            double accel = 320.0 * ((p / 1.65) - _dispMm) - 34.0 * _velMmS;
            _velMmS += accel * dt;
            _dispMm = Math.Clamp(_dispMm + _velMmS * dt, 0.0, 28.0);
            double excit = (v * 0.48 + 0.04) * (0.3 + 0.7 * (_dispMm / 18.0));
            _affection = Math.Clamp(_affection + ((p > 0.1 && v > 0.02) ? 0.32 * dt : -0.08 * dt), 0.0, 1.0);
            return (_targetGain * Math.Clamp(0.28 * excit, 0.0, 1.0), _dispMm, _affection);
        }
    }
}

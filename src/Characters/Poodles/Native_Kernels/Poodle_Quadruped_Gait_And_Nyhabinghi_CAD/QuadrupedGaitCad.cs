// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.GaitCad
{
    public enum GaitStandard { StandardA400Ms = 1, StandardAA300Ms = 2 }
    public enum GaitRegime { Stand = 0, NyhabinghiVerySlow = 1, NyhabinghiSlow = 2, Gallop123 = 3 }

    public sealed class QuadrupedGaitCadSolver
    {
        public const int StepDivisions = 16;
        private double _phaseNorm;
        private readonly GaitStandard _std;

        public QuadrupedGaitCadSolver(GaitStandard stdMode) => _std = stdMode;

        public (double PhaseNorm, int StepUnit16, int Beat123, double PoodleY, double HeadY) Advance(
            GaitRegime regime, double dtMs)
        {
            double period = regime switch
            {
                GaitRegime.NyhabinghiVerySlow => 1180.0,
                GaitRegime.NyhabinghiSlow => 820.0,
                GaitRegime.Gallop123 => _std == GaitStandard.StandardAA300Ms ? 300.0 : 400.0,
                _ => 1600.0
            };
            _phaseNorm = (_phaseNorm + Math.Max(0.0, dtMs) / period) % 1.0;
            int step16 = (int)Math.Floor(_phaseNorm * StepDivisions) & 15;
            int beat = _phaseNorm >= (2.0 / 3.0) ? 3 : (_phaseNorm >= (1.0 / 3.0) ? 2 : 1);
            double poodleY = regime == GaitRegime.Gallop123
                ? 3.20 * (0.68 * Math.Sin(2.0 * Math.PI * _phaseNorm) + 0.32 * Math.Sin(6.0 * Math.PI * _phaseNorm - 0.22))
                : 0.40 * Math.Sin(2.0 * Math.PI * _phaseNorm);
            return (_phaseNorm, step16, beat, poodleY, poodleY);
        }
    }
}

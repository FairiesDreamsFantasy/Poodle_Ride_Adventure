// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.Accessories
{
    public enum CharmGeometry
    {
        RoundTag = 0,
        HorizontalDiamond = 1,
        HeartMedallion = 2,
        MarigoldCrest = 3
    }

    public readonly record struct CharmTelemetry(
        double AngleRad,
        double AngularVelRadS,
        double ClaspTensionN,
        double KineticEnergyJ,
        double PotentialEnergyJ,
        bool ClaspSafe);

    public sealed class CollarCharmSolver
    {
        public const double GravityMps2 = 9.80665;
        public const double DiamondAspect = 1.6250;
        public const double MaxClaspLoadN = 280.0;

        private readonly CharmGeometry _geom;
        private readonly double _pivotLen;
        private readonly double _massKg;
        private readonly double _drag;
        private double _angle;
        private double _omega;

        public CollarCharmSolver(CharmGeometry geom, double pivotLenM, double massKg)
        {
            _geom = geom;
            _pivotLen = Math.Clamp(pivotLenM, 0.02, 0.25);
            _massKg = Math.Clamp(massKg, 0.005, 0.50);
            _drag = geom == CharmGeometry.HorizontalDiamond ? 1.12 : 1.05;
        }

        private double Alpha(double th, double om, double ax, double ay, double wind)
        {
            double gEff = Math.Max(1.0, GravityMps2 + ay);
            double relV = _pivotLen * om - wind * Math.Cos(th);
            double aero = (0.5 * 1.225 * _drag * 0.00038 * relV * Math.Abs(relV)) / (_massKg * _pivotLen);
            return -(gEff / _pivotLen) * Math.Sin(th) - (ax / _pivotLen) * Math.Cos(th) - aero - 4.2 * om;
        }

        public CharmTelemetry StepRk4(double dtSec, double ax, double ay, double wind, double gripN)
        {
            double dt = Math.Clamp(dtSec, 1e-6, 0.05);
            double th = _angle, om = _omega;
            double k1t = om, k1o = Alpha(th, om, ax, ay, wind);
            double k2t = om + 0.5 * dt * k1o, k2o = Alpha(th + 0.5 * dt * k1t, k2t, ax, ay, wind);
            double k3t = om + 0.5 * dt * k2o, k3o = Alpha(th + 0.5 * dt * k2t, k3t, ax, ay, wind);
            double k4t = om + dt * k3o, k4o = Alpha(th + dt * k3t, k4t, ax, ay, wind);

            _angle = Math.Clamp(th + (dt / 6.0) * (k1t + 2.0 * k2t + 2.0 * k3t + k4t), -1.35, 1.35);
            _omega = om + (dt / 6.0) * (k1o + 2.0 * k2o + 2.0 * k3o + k4o);

            double vsq = (_pivotLen * _omega) * (_pivotLen * _omega);
            double tension = Math.Max(0.0, _massKg * (GravityMps2 * Math.Cos(_angle) + vsq / _pivotLen)) + Math.Max(0.0, gripN);
            return new CharmTelemetry(
                _angle,
                _omega,
                tension,
                0.5 * _massKg * vsq,
                _massKg * GravityMps2 * _pivotLen * (1.0 - Math.Cos(_angle)),
                tension <= MaxClaspLoadN);
        }
    }
}

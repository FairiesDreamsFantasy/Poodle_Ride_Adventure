// SPDX-License-Identifier: GPL-3.0-or-later
// PhysicsConstraintsSprings.cs — C# 12 Analytical Critical Springs, RK4, Verlet, Head Stability

using System;

namespace PoodleRideAdventure.Engine.Physics
{
    public struct Spring1D
    {
        public double Position;
        public double Velocity;
        public double Target;
        public double OmegaRadS;
        public double DampingRatio;

        public void StepCriticalExact(double dtSec)
        {
            double w = OmegaRadS > 1e-9 ? OmegaRadS : 12.0;
            double x0 = Position - Target;
            double v0 = Velocity;
            double e = Math.Exp(-w * dtSec);
            double c2 = v0 + w * x0;
            double xt = (x0 + c2 * dtSec) * e;
            double vt = (c2 - w * (x0 + c2 * dtSec)) * e;
            Position = Target + xt;
            Velocity = vt;
        }

        public void StepRk4(double dtSec)
        {
            double w = OmegaRadS > 1e-9 ? OmegaRadS : 12.0;
            double z = Math.Max(0.0, DampingRatio);
            double x = Position - Target;
            double v = Velocity;
            double Accel(double xr, double vr) => -2.0 * z * w * vr - w * w * xr;

            double k1x = v, k1v = Accel(x, v);
            double k2x = v + 0.5 * dtSec * k1v, k2v = Accel(x + 0.5 * dtSec * k1x, k2x);
            double k3x = v + 0.5 * dtSec * k2v, k3v = Accel(x + 0.5 * dtSec * k2x, k3x);
            double k4x = v + dtSec * k3v, k4v = Accel(x + dtSec * k3x, k4x);

            Position = Target + x + (dtSec / 6.0) * (k1x + 2 * k2x + 2 * k3x + k4x);
            Velocity = v + (dtSec / 6.0) * (k1v + 2 * k2v + 2 * k3v + k4v);
        }
    }

    public sealed class RiderPoodleCoupler
    {
        private Spring1D _lean = new() { OmegaRadS = 14.0, DampingRatio = 1.0 };
        private Spring1D _collar = new() { OmegaRadS = 18.0, DampingRatio = 1.0 };

        public double PoodleHeadYOffset { get; private set; }
        public double RiderLeanYOffset => _lean.Position;
        public double CollarTension => _collar.Position;

        public void Step(double poodleRhythmY, double targetRiderLeanY, bool collarGrasped, double dtSec)
        {
            _lean.Target = targetRiderLeanY;
            _lean.StepCriticalExact(dtSec);
            _collar.Target = collarGrasped ? 1.0 : 0.0;
            _collar.StepCriticalExact(dtSec);
            // Standardization "A" Head Stability invariant: head never dips with rider lean
            PoodleHeadYOffset = poodleRhythmY;
        }
    }
}

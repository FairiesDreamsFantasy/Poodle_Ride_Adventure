// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.JumpReadiness
{
    public enum JumpKind { Standing = 0, StandardForward = 1, Running = 2 }

    public readonly record struct SurfaceSpec(
        double ImpedanceRayl1e6,
        double Restitution,
        double FrictionMu,
        double ModalDamping,
        bool Indoor,
        bool Granular,
        bool Slick);

    public readonly record struct LandingPhysics(
        double ForelimbEnergyJ,
        double HindlimbEnergyJ,
        double HindlimbDelayS,
        double HertzianPeakN,
        bool MicroSkidRisk,
        bool GranularScatter);

    public static class JumpSurfaceSolver
    {
        public const double Gravity = 9.80665;
        public const double ForelimbShare = 0.62;
        public const double HindlimbShare = 0.38;

        private static readonly SurfaceSpec[] Surfaces = new SurfaceSpec[]
        {
            new(10.50, 0.42, 0.34, 0.08, true,  false, true),  new( 9.80, 0.40, 0.38, 0.09, true,  false, true),
            new( 2.90, 0.32, 0.62, 0.22, true,  false, false), new( 2.20, 0.28, 0.64, 0.26, true,  false, false),
            new(11.20, 0.44, 0.56, 0.07, true,  false, false), new(13.80, 0.46, 0.58, 0.06, false, false, false),
            new( 7.40, 0.35, 0.72, 0.14, false, false, false), new( 0.65, 0.12, 0.78, 0.64, false, false, false),
            new( 0.42, 0.06, 0.74, 0.78, false, true,  false), new( 1.85, 0.16, 0.75, 0.48, false, true,  false),
            new( 1.35, 0.10, 0.66, 0.68, false, true,  false), new( 0.92, 0.05, 0.62, 0.82, false, true,  false),
            new( 0.58, 0.07, 0.44, 0.76, false, true,  false), new( 3.10, 0.48, 0.09, 0.05, false, false, true),
            new( 0.75, 0.04, 0.38, 0.86, false, true,  false), new( 0.85, 0.14, 0.84, 0.58, true,  false, false),
            new( 0.48, 0.09, 0.88, 0.74, true,  false, false), new( 1.45, 0.36, 0.92, 0.44, true,  false, false),
            new(45.00, 0.52, 0.48, 0.04, true,  false, false), new(18.40, 0.39, 0.68, 0.11, true,  false, false),
            new( 8.10, 0.38, 0.76, 0.10, false, false, false), new( 9.10, 0.36, 0.70, 0.12, false, false, false),
            new( 4.60, 0.24, 0.46, 0.32, false, false, false), new( 6.90, 0.34, 0.54, 0.15, true,  false, false),
            new( 0.72, 0.22, 0.79, 0.54, true,  false, false), new( 3.15, 0.33, 0.58, 0.20, true,  false, false),
            new( 7.80, 0.37, 0.80, 0.12, false, false, false), new( 2.10, 0.15, 0.60, 0.56, false, true,  false),
            new( 0.52, 0.08, 0.28, 0.68, false, false, true),  new( 1.48, 0.02, 0.24, 0.90, false, false, true),
            new( 2.55, 0.30, 0.65, 0.25, false, false, false), new( 0.36, 0.11, 0.85, 0.80, true,  false, false)
        };

        public static LandingPhysics ComputeLanding(
            JumpKind kind, bool isCrafted, int surfaceId, double massKg, double gaitMs, bool guard)
        {
            if (!isCrafted || guard) return new(0, 0, 0, 0, false, false);
            var s = Surfaces[(uint)surfaceId < 32u ? surfaceId : 0];
            double boost = gaitMs > 100 && gaitMs <= 310 ? 1.08 : 1.0;
            double vx = kind == JumpKind.Standing ? 0.0 : (kind == JumpKind.StandardForward ? 4.20 * boost : 8.60 * boost);
            double vy = (kind == JumpKind.Standing ? 4.35 : (kind == JumpKind.StandardForward ? 4.80 : 5.60)) * boost;
            double ke = 0.5 * Math.Max(2.0, massKg) * vy * vy;
            double tg = gaitMs > 100 ? gaitMs * 0.001 : 0.400;
            double stiff = (0.4 + 0.12 * s.ImpedanceRayl1e6) * (1.0 - 0.55 * s.ModalDamping);
            double peak = Math.Max(2.0, massKg) * Gravity + Math.Sqrt(Math.Max(0.0, ke * 650.0 * stiff));
            return new(
                ForelimbShare * ke,
                HindlimbShare * ke,
                tg * (0.115 + 0.085 * (vx / 8.60)),
                peak,
                s.Slick && vx > 2.5,
                s.Granular);
        }
    }
}

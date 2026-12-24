// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Quadruped Gait, Head Stability & Jump Ballistics Kernel (C# 12)

using System;

namespace PoodleRideAdventure.System.Engine.NativeKernels.QuadrupedBallisticsAndGait
{
    public enum PoodleLineage
    {
        AbigayRoseKone = 0,
        AnninneAmelia = 1,
        DymondDaisy = 2,
        AbigailMarigold = 3,
        ClassicWhite = 4,
        BabylonianOlgaOlivia = 90,
        BabylonianPriscilla = 91
    }

    public enum GaitMode
    {
        Idle = 0,
        VerySlowWalkNyhabinghi = 1,
        SlowWalkNyhabinghi = 2,
        Walk = 3,
        Trot = 4,
        Canter = 5,
        Gallop = 6
    }

    public enum JumpKind { None = 0, Standing = 1, Forward = 2, Running = 3 }

    public readonly record struct GaitMetrics(
        double CyclePeriodMs, double SpeedFtS, double StrideLengthFt,
        double PoodleYOffsetFt, double RiderYOffsetFt, double HeadYOffsetFt,
        double Phase0To1, int BeatIndex, int StepUnit0To15, bool FootfallTriggered);

    public readonly record struct LandingTelemetry(
        double TouchdownVzFtS, double ForelimbImpulseNs, double HindlimbImpulseNs, double LandingKineticJ);

    public static class QuadrupedGaitSolver
    {
        public const double GravityFtS2 = 32.1740485564;
        public const double FtToMeters = 0.3048;
        public const double ForelimbFraction = 0.62;
        public const double HindlimbFraction = 0.38;
        public const double StdAGallopPeriodMs = 400.0;
        public const double StdAAGallopPeriodMs = 300.0;

        public static bool IsBabylonian(PoodleLineage l) =>
            l == PoodleLineage.BabylonianOlgaOlivia || l == PoodleLineage.BabylonianPriscilla;

        public static double GallopPeriodMs(PoodleLineage l) =>
            IsBabylonian(l) ? 0.0 : (l == PoodleLineage.AbigailMarigold ? StdAAGallopPeriodMs : StdAGallopPeriodMs);

        public static double ComputeApexFt(double vz0) =>
            (double.IsFinite(vz0) && vz0 > 0.0) ? (vz0 * vz0) / (2.0 * GravityFtS2) : 0.0;

        public static double ComputeFlightTimeSec(double vz0) =>
            (double.IsFinite(vz0) && vz0 > 0.0) ? (2.0 * vz0) / GravityFtS2 : 0.0;

        public static GaitMetrics? EvaluateGait(PoodleLineage lineage, GaitMode mode,
                                                double elapsedMs, double prevElapsedMs, double riderLeanRatio)
        {
            if (IsBabylonian(lineage)) return null;
            double period = mode switch
            {
                GaitMode.Idle => 1000.0,
                GaitMode.VerySlowWalkNyhabinghi => 1200.0,
                GaitMode.SlowWalkNyhabinghi => 900.0,
                GaitMode.Walk => 680.0,
                GaitMode.Trot => 520.0,
                GaitMode.Canter => 450.0,
                GaitMode.Gallop => GallopPeriodMs(lineage),
                _ => 680.0
            };
            double scale = lineage == PoodleLineage.AbigailMarigold ? 1.12 : 1.0;
            double speed = mode switch
            {
                GaitMode.VerySlowWalkNyhabinghi => 2.4 * scale,
                GaitMode.SlowWalkNyhabinghi => 4.2 * scale,
                GaitMode.Walk => 7.5 * scale,
                GaitMode.Trot => 12.0 * scale,
                GaitMode.Canter => 17.5 * scale,
                GaitMode.Gallop => 24.0 * scale,
                _ => 0.0
            };
            double amp = mode switch
            {
                GaitMode.Idle => 0.02,
                GaitMode.VerySlowWalkNyhabinghi => 0.06,
                GaitMode.SlowWalkNyhabinghi => 0.09,
                GaitMode.Walk => 0.14,
                GaitMode.Trot => 0.24,
                GaitMode.Canter => 0.34,
                GaitMode.Gallop => 0.46,
                _ => 0.0
            };
            double tNow = Math.Max(0.0, double.IsFinite(elapsedMs) ? elapsedMs : 0.0);
            double tPrev = Math.Max(0.0, double.IsFinite(prevElapsedMs) ? prevElapsedMs : 0.0);
            double phase = (tNow % period) / period;
            double prevPhase = (tPrev % period) / period;
            double poodleY = amp * Math.Sin(2.0 * Math.PI * phase);
            double lean = Math.Clamp(double.IsFinite(riderLeanRatio) ? riderLeanRatio : 0.0, 0.0, 1.0);
            int beatNow = BeatForPhase(mode, phase);
            int beatPrev = BeatForPhase(mode, prevPhase);
            int stepUnit = Math.Clamp((int)Math.Floor(phase * 16.0), 0, 15);
            return new GaitMetrics(period, speed, speed * period / 1000.0,
                poodleY, poodleY - 0.38 * lean, poodleY, phase, beatNow, stepUnit,
                mode != GaitMode.Idle && (beatNow != beatPrev || phase < prevPhase));
        }

        private static int BeatForPhase(GaitMode mode, double phase)
        {
            if (mode == GaitMode.Gallop || mode == GaitMode.Canter)
                return phase < 0.28 ? 1 : (phase < 0.60 ? 2 : 3);
            return Math.Min(4, (int)(phase * 4.0) + 1);
        }
    }

    public sealed class QuadrupedBallisticBody
    {
        public PoodleLineage Lineage { get; }
        public JumpKind JumpKind { get; private set; }
        public bool Airborne { get; private set; }
        public double XFt { get; private set; }
        public double YFt { get; private set; }
        public double ZFt { get; private set; }
        public double PeakAltitudeFt { get; private set; }
        private readonly double _massKg;
        private double _vx, _vy, _vz;

        public QuadrupedBallisticBody(PoodleLineage lineage, double massKg, double xFt, double yFt)
        {
            Lineage = lineage;
            _massKg = Math.Clamp(double.IsFinite(massKg) ? massKg : 55.0, 12.0, 180.0);
            XFt = double.IsFinite(xFt) ? xFt : 0.0;
            YFt = double.IsFinite(yFt) ? yFt : 0.0;
        }

        public bool Launch(JumpKind kind, double headingRad, double groundSpeedFtS, double verticalBoostFtS = 0.0)
        {
            if (QuadrupedGaitSolver.IsBabylonian(Lineage) || kind == JumpKind.None) return false;
            double spd = Math.Clamp(double.IsFinite(groundSpeedFtS) ? groundSpeedFtS : 0.0, 0.0, 48.0);
            double baseVz = 15.2, mult = 0.0;
            if (kind == JumpKind.Forward) { baseVz = 16.4; mult = 1.05; spd = Math.Max(spd, 6.0); }
            else if (kind == JumpKind.Running) { baseVz = 19.6; mult = 1.18; spd = Math.Max(spd, 14.0); }
            double vz0 = Math.Clamp(baseVz + (double.IsFinite(verticalBoostFtS) ? verticalBoostFtS : 0.0), 6.0, 38.0);
            double vh = spd * mult;
            JumpKind = kind;
            Airborne = true;
            ZFt = 0.0;
            _vx = vh * Math.Cos(headingRad);
            _vy = vh * Math.Sin(headingRad);
            _vz = vz0;
            PeakAltitudeFt = QuadrupedGaitSolver.ComputeApexFt(vz0);
            return true;
        }

        public LandingTelemetry? Step(double dtSec)
        {
            if (QuadrupedGaitSolver.IsBabylonian(Lineage) || !Airborne) return null;
            double dt = Math.Clamp(double.IsFinite(dtSec) ? dtSec : 0.0, 0.0, 0.1);
            if (dt <= 0.0) return null;
            double drag = Math.Exp(-0.018 * dt);
            double nvx = _vx * drag, nvy = _vy * drag, nvz = _vz - QuadrupedGaitSolver.GravityFtS2 * dt;
            double avx = 0.5 * (_vx + nvx), avy = 0.5 * (_vy + nvy), avz = 0.5 * (_vz + nvz);
            double nz = ZFt + avz * dt;
            if (nz > PeakAltitudeFt) PeakAltitudeFt = nz;
            if (nz <= 0.0 && _vz <= 0.0)
            {
                double frac = (ZFt > 0.0 && (ZFt - nz) > 1e-9) ? Math.Clamp(ZFt / (ZFt - nz), 0.0, 1.0) : 1.0;
                double subDt = dt * frac;
                XFt += avx * subDt; YFt += avy * subDt; ZFt = 0.0;
                double impFtS = Math.Abs(_vz - QuadrupedGaitSolver.GravityFtS2 * subDt);
                double impMS = impFtS * QuadrupedGaitSolver.FtToMeters;
                double totalJ = _massKg * impMS;
                _vz = 0.0; Airborne = false; JumpKind = JumpKind.None;
                return new LandingTelemetry(impFtS, totalJ * 0.62, totalJ * 0.38, 0.5 * _massKg * impMS * impMS);
            }
            XFt += avx * dt; YFt += avy * dt; ZFt = nz;
            _vx = nvx; _vy = nvy; _vz = nvz;
            return null;
        }

        public void CancelOnPauseOrExit()
        {
            Airborne = false; JumpKind = JumpKind.None; ZFt = _vx = _vy = _vz = 0.0;
        }
    }
}

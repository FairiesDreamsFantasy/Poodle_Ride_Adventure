// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.System.AI.AnimalBehavior
{
    public enum PoodleId : byte
    {
        Abigay = 0,
        AnninneAmelia = 1,
        Dymond = 2,
        Abigail = 3,
        ClassicWhiteA = 4,
        ClassicWhiteAA = 5,
        OlgaOlivia = 6,
        Priscilla = 7
    }

    public enum PoodleLineage : byte { Crafted = 0, Classic = 1, Babylonian = 2 }
    public enum NoseStandard : byte { WarmDryStdA = 0, ColdWetStdC = 1 }

    public enum GaitAction : byte
    {
        Idle = 0,
        NyhabinghiVerySlow = 1,
        NyhabinghiSlow = 2,
        Trot = 3,
        Gallop123 = 4,
        StandingJump = 5,
        RunningJump = 6,
        BabylonianJerky = 7
    }

    public readonly record struct PoodleSpec(
        PoodleId Id,
        PoodleLineage Lineage,
        NoseStandard Nose,
        double BarkBaseGain,
        double PettingGain,
        double GallopPeriodMs,
        double EchoEarlyMs,
        double EchoLateMs,
        double TailAngleDeg,
        bool UsesCraftedGallop,
        bool UsesCraftedJump,
        bool DefaultsToBowBark
    );

    public readonly record struct BehaviorInput(
        PoodleId PoodleId,
        double SpeedFps,
        double Stamina,
        bool JumpRequested,
        bool CollarGrasped,
        bool BeingPetted,
        double BaseYPx,
        double PoodleYOffset,
        double RiderYOffset,
        uint TickIndex
    );

    public readonly record struct BehaviorDecision(
        GaitAction Gait,
        double ActivePeriodMs,
        double HeadYPx,
        double TorsoYPx,
        double TailAngleDeg,
        double PettingAudioGain,
        double ChaoticJitterPx,
        bool AllowCraftedJumpSynth,
        bool AllowElegantGallopSynth
    );

    public static class AnimalPoodleBehaviorKernel
    {
        public static bool IsBabylonian(PoodleId id) =>
            id is PoodleId.OlgaOlivia or PoodleId.Priscilla;

        public static PoodleSpec? LookupSpec(PoodleId id) => id switch
        {
            PoodleId.Abigay => new(id, PoodleLineage.Crafted, NoseStandard.WarmDryStdA, 0.5125, 1.040, 400.0, 150.0, 300.0, 35.0, true, true, true),
            PoodleId.AnninneAmelia => new(id, PoodleLineage.Crafted, NoseStandard.WarmDryStdA, 0.5000, 1.040, 400.0, 120.0, 250.0, 45.0, true, true, true),
            PoodleId.Dymond => new(id, PoodleLineage.Crafted, NoseStandard.WarmDryStdA, 0.5000, 1.040, 400.0, 150.0, 300.0, 38.0, true, true, true),
            PoodleId.Abigail => new(id, PoodleLineage.Crafted, NoseStandard.WarmDryStdA, 0.5000, 1.050, 300.0, 150.0, 300.0, 36.0, true, true, true),
            PoodleId.ClassicWhiteA => new(id, PoodleLineage.Classic, NoseStandard.WarmDryStdA, 0.5000, 1.000, 400.0, 150.0, 300.0, 30.0, true, true, false),
            PoodleId.ClassicWhiteAA => new(id, PoodleLineage.Classic, NoseStandard.WarmDryStdA, 0.5000, 1.000, 300.0, 150.0, 300.0, 30.0, true, true, false),
            PoodleId.OlgaOlivia or PoodleId.Priscilla =>
                new(id, PoodleLineage.Babylonian, NoseStandard.ColdWetStdC, 0.3500, 0.800, 0.0, 0.0, 0.0, 12.0, false, false, false),
            _ => null
        };

        public static double HeadYStable(double baseYPx, double poodleYOffset, double riderYOffset)
        {
            _ = riderYOffset;
            return (double.IsFinite(baseYPx) ? baseYPx : 0.0) + (double.IsFinite(poodleYOffset) ? poodleYOffset : 0.0);
        }

        private static double BabylonianJitter(uint tick)
        {
            uint x = unchecked(tick * 2654435761u) ^ 0x9E3779B9u;
            x ^= x >> 16;
            return ((int)(x & 15u) - 7) * 0.85;
        }

        public static (double Phase, uint Beat1To3) GallopBeatPhase(double elapsedMs, double periodMs)
        {
            if (!double.IsFinite(elapsedMs) || !double.IsFinite(periodMs) || periodMs <= 0.0)
                return (0.0, 0u);
            double cycle = periodMs * 3.0;
            double t = elapsedMs % cycle;
            if (t < 0.0) t += cycle;
            uint beat = Math.Min(3u, (uint)Math.Floor(t / periodMs) + 1u);
            return (t / cycle, beat);
        }

        public static BehaviorDecision DecideBehavior(in BehaviorInput input)
        {
            var specOpt = LookupSpec(input.PoodleId);
            if (specOpt is null)
                return new BehaviorDecision(GaitAction.Idle, 0, 0, 0, 0, 0, 0, false, false);
            PoodleSpec spec = specOpt.Value;

            double speed = double.IsFinite(input.SpeedFps) && input.SpeedFps > 0.0 ? input.SpeedFps : 0.0;
            double baseY = double.IsFinite(input.BaseYPx) ? input.BaseYPx : 0.0;
            double poodleY = double.IsFinite(input.PoodleYOffset) ? input.PoodleYOffset : 0.0;
            double riderY = double.IsFinite(input.RiderYOffset) ? input.RiderYOffset : 0.0;
            double petGain = input.BeingPetted ? spec.PettingGain : 0.0;

            if (spec.Lineage == PoodleLineage.Babylonian)
            {
                double jitter = speed > 0.1 ? BabylonianJitter(input.TickIndex) : 0.0;
                return new BehaviorDecision(
                    speed > 0.1 ? GaitAction.BabylonianJerky : GaitAction.Idle,
                    0.0, baseY + poodleY + jitter, baseY + poodleY + riderY * 0.5,
                    spec.TailAngleDeg, petGain, jitter, false, false
                );
            }

            double headY = HeadYStable(baseY, poodleY, riderY);
            double torsoY = baseY + poodleY + (input.CollarGrasped ? riderY * 0.35 : riderY * 0.20);

            if (input.JumpRequested && spec.UsesCraftedJump)
            {
                return new BehaviorDecision(
                    speed >= 8.0 ? GaitAction.RunningJump : GaitAction.StandingJump,
                    spec.GallopPeriodMs, headY, torsoY, spec.TailAngleDeg, petGain, 0.0, true, spec.UsesCraftedGallop
                );
            }

            (GaitAction gait, double period) = speed switch
            {
                < 0.25 => (GaitAction.Idle, 0.0),
                < 2.2 => (GaitAction.NyhabinghiVerySlow, 920.0),
                < 4.8 => (GaitAction.NyhabinghiSlow, 680.0),
                < 9.5 => (GaitAction.Trot, 480.0),
                _ => input.Stamina < 0.12 ? (GaitAction.Trot, 480.0) : (GaitAction.Gallop123, spec.GallopPeriodMs)
            };

            return new BehaviorDecision(
                gait, period, headY, torsoY, spec.TailAngleDeg, petGain, 0.0,
                spec.UsesCraftedJump, spec.UsesCraftedGallop
            );
        }
    }
}

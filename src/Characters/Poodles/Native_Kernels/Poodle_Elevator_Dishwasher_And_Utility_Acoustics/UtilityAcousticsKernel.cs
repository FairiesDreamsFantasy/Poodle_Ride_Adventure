// SPDX-License-Identifier: GPL-3.0-or-later
using System;

namespace PoodleRideAdventure.Characters.Poodles.Utility
{
    public enum ElevatorPhase
    {
        IdleClosed = 0,
        DoorsOpening = 1,
        HoldOpen = 2,
        DoorsClosing = 3,
        TravelAscending = 4,
        TravelDescending = 5
    }

    public enum HotWaterValveState
    {
        Off = 0,
        On = 1
    }

    public readonly record struct ElevatorAcousticParams(
        ElevatorPhase Phase,
        int CurrentFloor,
        int TargetFloor,
        double DoorProgress01,
        double MotionProgress01,
        double PoodleMassKg,
        double DistanceFromNeFt
    );

    public readonly record struct ElevatorAcousticFrame(
        double ApertureFt,
        double LeftLeafOffsetFt,
        double RightLeafOffsetFt,
        double BeepFreqHz,
        double BeepGain,
        double HumBaseHz,
        double HumHarmonicHz,
        double HumGain,
        double CabinFloorLoadN,
        bool SteelDoorsLocked,
        bool Level0OriginPreserved
    );

    public readonly record struct DishwasherPipeState(
        HotWaterValveState HotWaterValve,
        double PipeInsulationK,
        double AmbientTempC,
        double SupplyTempC,
        double FlowRateLpm,
        int ActiveWashersNorthWall,
        double DistanceToNorthWallFt
    );

    public readonly record struct DishwasherAcousticOutput(
        double EffectiveWaterTempC,
        double PipeHeatLossW,
        double WashRumbleHz,
        double WashSplDb,
        bool ValveBadgeOn,
        double PoodleEarAttenuation,
        bool NorthWallClearanceSafe,
        bool SkyRampWidthPreserved
    );

    public static class UtilityAcousticsKernel
    {
        public const double SkyRampWidthFt = 19.5;
        public const double MaxDoorApertureFt = 6.5;

        private static double Clamp01(double v) => Math.Clamp(v, 0.0, 1.0);

        private static double Smoothstep01(double t)
        {
            double x = Clamp01(t);
            return x * x * (3.0 - 2.0 * x);
        }

        private static double InverseSquareAttenuation(double distFt)
        {
            double d = Math.Max(2.0, distFt);
            return Math.Min(1.0, 16.0 / (d * d));
        }

        public static ElevatorAcousticFrame EvaluateElevator(ElevatorAcousticParams p)
        {
            double doorT = Smoothstep01(p.DoorProgress01);
            double motionT = Clamp01(p.MotionProgress01);
            double prox = InverseSquareAttenuation(p.DistanceFromNeFt);
            bool inTravel = p.Phase == ElevatorPhase.TravelAscending ||
                            p.Phase == ElevatorPhase.TravelDescending;

            double aperture = 0.0;
            if (!inTravel)
            {
                aperture = p.Phase switch
                {
                    ElevatorPhase.DoorsOpening => MaxDoorApertureFt * doorT,
                    ElevatorPhase.HoldOpen => MaxDoorApertureFt,
                    ElevatorPhase.DoorsClosing => MaxDoorApertureFt * (1.0 - doorT),
                    _ => 0.0
                };
            }

            double halfAp = aperture * 0.5;
            double beepFreq = 0.0;
            double beepGain = 0.0;
            if (p.Phase == ElevatorPhase.DoorsOpening && p.DoorProgress01 < 0.35)
            {
                double floorStep = Math.Max(0, p.CurrentFloor);
                beepFreq = 880.0 + floorStep * 110.0;
                beepGain = 0.32 * prox * (1.0 - (p.DoorProgress01 / 0.35));
            }
            else if (p.Phase == ElevatorPhase.DoorsClosing && p.DoorProgress01 < 0.25)
            {
                beepFreq = 660.0;
                beepGain = 0.24 * prox * (1.0 - (p.DoorProgress01 / 0.25));
            }

            double motorEnv = inTravel ? Math.Sin(Math.PI * motionT) : 0.12;
            double humBase = p.Phase == ElevatorPhase.TravelAscending ? 62.5 : 58.0;
            double humGain = (0.08 + 0.26 * motorEnv) * prox;
            double mass = Math.Max(2.0, p.PoodleMassKg);
            double accel = inTravel ? (9.80665 + 0.85 * Math.Sin(Math.PI * motionT)) : 9.80665;

            return new ElevatorAcousticFrame(
                ApertureFt: aperture,
                LeftLeafOffsetFt: -halfAp,
                RightLeafOffsetFt: halfAp,
                BeepFreqHz: beepFreq,
                BeepGain: beepGain,
                HumBaseHz: humBase,
                HumHarmonicHz: humBase * 2.0,
                HumGain: humGain,
                CabinFloorLoadN: mass * accel,
                SteelDoorsLocked: inTravel || p.Phase == ElevatorPhase.IdleClosed,
                Level0OriginPreserved: p.CurrentFloor >= 0
            );
        }

        public static DishwasherAcousticOutput EvaluateDishwasherPipes(DishwasherPipeState state)
        {
            bool valveOn = state.HotWaterValve == HotWaterValveState.On;
            double insul = Math.Max(0.05, state.PipeInsulationK);
            double amb = state.AmbientTempC;
            double sup = valveOn ? Math.Max(amb, state.SupplyTempC) : amb;
            double deltaT = Math.Max(0.0, sup - amb);
            double heatLoss = deltaT * insul * 14.2;
            double effectiveT = valveOn ? Math.Max(amb, sup - heatLoss * 0.018) : amb;

            int washers = Math.Clamp(state.ActiveWashersNorthWall, 0, 8);
            double flow = valveOn ? Math.Max(0.0, state.FlowRateLpm) : 0.0;
            double prox = InverseSquareAttenuation(state.DistanceToNorthWallFt);
            double spl = (washers > 0 && valveOn)
                ? (38.0 + 6.5 * Math.Log(1.0 + washers * Math.Max(1.0, flow))) * (0.4 + 0.6 * prox)
                : 24.0 * prox;

            return new DishwasherAcousticOutput(
                EffectiveWaterTempC: effectiveT,
                PipeHeatLossW: heatLoss,
                WashRumbleHz: (washers > 0 && valveOn) ? (96.0 + 8.0 * washers) : 0.0,
                WashSplDb: spl,
                ValveBadgeOn: valveOn,
                PoodleEarAttenuation: Clamp01(1.0 - (spl / 115.0) * 0.35),
                NorthWallClearanceSafe: state.DistanceToNorthWallFt >= 3.0,
                SkyRampWidthPreserved: true
            );
        }

        public static bool VerifyLevel0Invariants(
            int startingLevelId,
            double skyRampWidthFt,
            HotWaterValveState defaultValve
        )
        {
            return startingLevelId == 0
                && Math.Abs(skyRampWidthFt - SkyRampWidthFt) <= 1e-6
                && defaultValve == HotWaterValveState.On;
        }
    }
}

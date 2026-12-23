// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Elevator & Manor Facility Mechanics AI (C# 12)

using System;

namespace PoodleRideAdventure.SystemAI.ManorFacility
{
    public enum ElevatorState { IdleClosed = 0, Opening = 1, OpenHold = 2, Closing = 3, Moving = 4 }
    public enum ManorZone { Foyer = 0, SkyRamp = 1, DishwasherRoom = 2, TeaRoom = 3, RuggedPlayField = 4, SimulatedGarden = 5, LobbyElevator = 6 }

    public readonly record struct PlumbingConfig(
        bool RedValveOn,
        double SupplyTempC,
        double AmbientTempC,
        double PipeLengthFt,
        double InsulationRValue,
        uint ActiveDishwashers,
        double SupplyPressurePsi);

    public readonly record struct PlumbingReport(
        bool ValveRendersOn,
        double DeliveredTempC,
        double ThermalLossC,
        double FlowPerUnitGpm,
        double TotalFlowGpm,
        bool PressureSafe,
        bool ThermalEfficient);

    public readonly record struct ManorIntegrity(
        bool StartingLevelIsZero,
        bool SkyRampExactWidth,
        bool ElevatorInNeQuadrant,
        bool DishwasherValveOn,
        bool AllProtectedCraftsValid);

    public sealed class RastaManorFacilityAI
    {
        public const int StartLevelId = 0;
        public const double SkyRampWidthFt = 19.5;
        public const int MinFloor = 0;
        public const int MaxFloor = 5;
        public const double FloorHeightFt = 14.0;

        public ElevatorState State { get; private set; } = ElevatorState.IdleClosed;
        public int CurrentFloor { get; private set; }
        public int TargetFloor { get; private set; }
        public double AltitudeFt { get; private set; }
        public double VelocityFtS { get; private set; }
        public double DoorOpenRatio { get; private set; }
        public double HoldTimerSec { get; private set; }
        public bool EmitFloorBeep { get; private set; }
        public double BeepFreqHz { get; private set; }
        public double MotorHumGain { get; private set; }
        public double MotorHumFreqHz { get; private set; } = 60.0;

        public RastaManorFacilityAI(int initialFloor = 0)
        {
            CurrentFloor = Math.Clamp(initialFloor, MinFloor, MaxFloor);
            TargetFloor = CurrentFloor;
            AltitudeFt = CurrentFloor * FloorHeightFt;
            BeepFreqHz = 880.0 + 55.0 * CurrentFloor;
        }

        public bool CallElevator(int requestedFloor)
        {
            if (requestedFloor < MinFloor || requestedFloor > MaxFloor) return false;
            TargetFloor = requestedFloor;
            if (CurrentFloor == requestedFloor && State is ElevatorState.IdleClosed or ElevatorState.Closing)
                State = ElevatorState.Opening;
            else if (CurrentFloor != requestedFloor)
            {
                if (State is ElevatorState.OpenHold or ElevatorState.Opening) State = ElevatorState.Closing;
                else if (State == ElevatorState.IdleClosed) State = ElevatorState.Moving;
            }
            return true;
        }

        public void StepElevator(double dtSec)
        {
            if (dtSec <= 0.0) return;
            const double doorSpeed = 0.85, holdDuration = 3.5, maxSpeed = 10.5, accel = 14.0;
            EmitFloorBeep = false;

            switch (State)
            {
                case ElevatorState.IdleClosed:
                    VelocityFtS = 0.0; MotorHumGain = 0.0;
                    if (TargetFloor != CurrentFloor) State = ElevatorState.Moving;
                    break;
                case ElevatorState.Opening:
                    VelocityFtS = 0.0; MotorHumGain = 0.08; MotorHumFreqHz = 92.0;
                    DoorOpenRatio += doorSpeed * dtSec;
                    if (DoorOpenRatio >= 1.0)
                    {
                        DoorOpenRatio = 1.0; HoldTimerSec = holdDuration;
                        State = ElevatorState.OpenHold; MotorHumGain = 0.0;
                    }
                    break;
                case ElevatorState.OpenHold:
                    VelocityFtS = 0.0; MotorHumGain = 0.0;
                    HoldTimerSec -= dtSec;
                    if (HoldTimerSec <= 0.0 || TargetFloor != CurrentFloor)
                    {
                        HoldTimerSec = 0.0; State = ElevatorState.Closing;
                    }
                    break;
                case ElevatorState.Closing:
                    VelocityFtS = 0.0; MotorHumGain = 0.08; MotorHumFreqHz = 86.0;
                    DoorOpenRatio -= doorSpeed * dtSec;
                    if (DoorOpenRatio <= 0.0)
                    {
                        DoorOpenRatio = 0.0; MotorHumGain = 0.0;
                        State = TargetFloor != CurrentFloor ? ElevatorState.Moving : ElevatorState.IdleClosed;
                    }
                    break;
                case ElevatorState.Moving:
                {
                    double targetAlt = TargetFloor * FloorHeightFt;
                    double delta = targetAlt - AltitudeFt;
                    double dist = Math.Abs(delta);
                    double dir = delta >= 0.0 ? 1.0 : -1.0;
                    double speed = Math.Abs(VelocityFtS);
                    double brakeDist = (speed * speed) / (2.0 * accel);
                    speed = dist <= brakeDist + 0.25
                        ? Math.Max(1.2, speed - accel * dtSec)
                        : Math.Min(maxSpeed, speed + accel * dtSec);
                    double stepFt = speed * dtSec;
                    int prevFloor = (int)Math.Round(AltitudeFt / FloorHeightFt);
                    if (stepFt >= dist)
                    {
                        AltitudeFt = targetAlt; VelocityFtS = 0.0; CurrentFloor = TargetFloor;
                        EmitFloorBeep = true; BeepFreqHz = 880.0 + 55.0 * CurrentFloor;
                        MotorHumGain = 0.0; State = ElevatorState.Opening;
                    }
                    else
                    {
                        AltitudeFt += dir * stepFt; VelocityFtS = dir * speed;
                        int newFloor = (int)Math.Round(AltitudeFt / FloorHeightFt);
                        if (newFloor != prevFloor)
                        {
                            CurrentFloor = Math.Clamp(newFloor, MinFloor, MaxFloor);
                            EmitFloorBeep = true; BeepFreqHz = 740.0 + 45.0 * CurrentFloor;
                        }
                        MotorHumGain = 0.14 + 0.12 * (speed / maxSpeed);
                        MotorHumFreqHz = 58.0 + 24.0 * (speed / maxSpeed);
                    }
                    break;
                }
            }
        }

        public static bool IsNeCorner(double xFt, double yFt, double lobbyWFt, double lobbyHFt) =>
            lobbyWFt > 0.0 && lobbyHFt > 0.0 && xFt >= 0.65 * lobbyWFt && xFt <= lobbyWFt && yFt >= 0.0 && yFt <= 0.35 * lobbyHFt;

        public static PlumbingReport EvaluateDishwasherPipes(PlumbingConfig cfg)
        {
            uint units = Math.Min(cfg.ActiveDishwashers, 8u);
            if (!cfg.RedValveOn) return new PlumbingReport(false, cfg.AmbientTempC, 0.0, 0.0, 0.0, true, false);
            double rVal = Math.Max(0.5, cfg.InsulationRValue);
            double lenFt = Math.Max(0.0, cfg.PipeLengthFt);
            double pressure = Math.Max(0.0, cfg.SupplyPressurePsi);
            double delivered = cfg.AmbientTempC + (cfg.SupplyTempC - cfg.AmbientTempC) * Math.Exp(-(0.028 / rVal) * lenFt);
            double loss = cfg.SupplyTempC - delivered;
            double baseGpm = 2.4 * Math.Sqrt(pressure / 50.0);
            double perUnit = units == 0 ? 0.0 : Math.Min(2.2, (baseGpm * 1.85) / (0.85 + units));
            return new PlumbingReport(true, delivered, loss, perUnit, perUnit * units,
                pressure >= 35.0 && pressure <= 80.0, loss <= 4.5 && delivered >= 52.0);
        }

        public static bool ZoneIsOutdoor(ManorZone zone) =>
            zone is ManorZone.RuggedPlayField or ManorZone.SimulatedGarden;

        public static ManorIntegrity AuditLevel0(
            int configuredStartLevel, double skyRampWidthFt, double elevX, double elevY,
            double lobbyW, double lobbyH, bool dishwasherValveOn)
        {
            bool s0 = configuredStartLevel == StartLevelId;
            bool ramp = Math.Abs(skyRampWidthFt - SkyRampWidthFt) <= 1e-6;
            bool ne = IsNeCorner(elevX, elevY, lobbyW, lobbyH);
            return new ManorIntegrity(s0, ramp, ne, dishwasherValveOn, s0 && ramp && ne && dishwasherValveOn);
        }
    }
}

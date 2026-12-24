// SPDX-License-Identifier: GPL-3.0-or-later
// RastaManorMechanisms.cs — C# 12 Dishwasher Hydraulics, Lobby Elevator, & Tea Room Audit

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.Engine.Manor
{
    public enum ElevatorDoorState { Closed = 0, Opening = 1, Open = 2, Closing = 3 }
    public readonly record struct TeaRoomTable(uint TableId, double CenterXFt, double CenterYFt, double RadiusFt);
    public readonly record struct TeaRoomAuditResult(bool EastValid, bool SouthValid, bool CorridorY200Clear, int Conflicts, bool Passed);

    public sealed class DishwasherRoomHydraulics
    {
        public bool HotWaterValveOn { get; private set; } = true; // Canonical default: "ON"
        public string ValveLabel => HotWaterValveOn ? "ON" : "OFF";
        public double SupplyTempF { get; set; } = 135.0;
        public double SupplyPressurePsi { get; set; } = 55.0;
        public double AmbientTempF { get; set; } = 70.0;

        public void SetValve(bool on) => HotWaterValveOn = on;

        public (double PressurePsi, double FlowGpm, double InletTempF) SolveBay(
            double pipeLengthFt, double insulationIn, int activeBays)
        {
            if (!HotWaterValveOn || activeBays <= 0)
                return (0.0, 0.0, AmbientTempF);
            double load = activeBays > 1 ? 1.0 / (1.0 + 0.08 * (activeBays - 1)) : 1.0;
            double psi = Math.Max(5.0, SupplyPressurePsi * load - 0.14 * pipeLengthFt);
            double flow = 1.65 * Math.Sqrt(psi / 55.0);
            double insulFactor = 1.0 / (1.0 + 2.4 * Math.Max(0.1, insulationIn));
            double decay = 0.0085 * insulFactor / Math.Max(0.25, flow);
            double temp = AmbientTempF + (SupplyTempF - AmbientTempF) * Math.Exp(-decay * pipeLengthFt);
            return (psi, flow, temp);
        }
    }

    public sealed class LobbyElevatorKinematics
    {
        public int CurrentFloor { get; private set; }
        public int TargetFloor { get; private set; }
        public int MinFloor { get; }
        public int MaxFloor { get; }
        public double FloorHeightFt { get; }
        public double CarZFt { get; private set; }
        public double CarVzFps { get; private set; }
        public ElevatorDoorState DoorState { get; private set; } = ElevatorDoorState.Closed;
        public double DoorOpenFraction { get; private set; }
        public double HumGain { get; private set; } = 0.02;
        public bool BeepTriggered { get; private set; }
        private double _holdSec;

        public LobbyElevatorKinematics(int minFloor = -1, int maxFloor = 3, double floorHeightFt = 14.0)
        {
            MinFloor = minFloor;
            MaxFloor = maxFloor;
            FloorHeightFt = floorHeightFt;
            CurrentFloor = TargetFloor = (0 >= minFloor && 0 <= maxFloor) ? 0 : minFloor;
            CarZFt = CurrentFloor * floorHeightFt;
        }

        public bool CallFloor(int floor)
        {
            if (floor < MinFloor || floor > MaxFloor) return false;
            TargetFloor = floor;
            if (floor == CurrentFloor && Math.Abs(CarVzFps) <= 1e-6 && DoorState is ElevatorDoorState.Closed or ElevatorDoorState.Closing)
                DoorState = ElevatorDoorState.Opening;
            else if (DoorState is ElevatorDoorState.Open or ElevatorDoorState.Opening)
                DoorState = ElevatorDoorState.Closing;
            return true;
        }

        public void Step(double dtSec)
        {
            BeepTriggered = false;
            if (DoorState == ElevatorDoorState.Opening)
            {
                DoorOpenFraction = Math.Min(1.0, DoorOpenFraction + 0.85 * dtSec);
                if (DoorOpenFraction >= 1.0) { DoorState = ElevatorDoorState.Open; _holdSec = 4.0; }
                HumGain = 0.08;
                return;
            }
            if (DoorState == ElevatorDoorState.Open)
            {
                _holdSec -= dtSec;
                if (_holdSec <= 0.0 || TargetFloor != CurrentFloor) DoorState = ElevatorDoorState.Closing;
                HumGain = 0.02;
                return;
            }
            if (DoorState == ElevatorDoorState.Closing)
            {
                DoorOpenFraction = Math.Max(0.0, DoorOpenFraction - 0.85 * dtSec);
                if (DoorOpenFraction <= 0.0) DoorState = ElevatorDoorState.Closed;
                HumGain = 0.08;
                return;
            }

            double targetZ = TargetFloor * FloorHeightFt;
            double err = targetZ - CarZFt;
            if (Math.Abs(err) <= 0.02 && Math.Abs(CarVzFps) <= 0.15)
            {
                CarZFt = targetZ; CarVzFps = 0;
                if (CurrentFloor != TargetFloor) { CurrentFloor = TargetFloor; BeepTriggered = true; DoorState = ElevatorDoorState.Opening; }
                HumGain = 0.02;
                return;
            }
            double dir = err >= 0 ? 1.0 : -1.0;
            double stopDist = (CarVzFps * CarVzFps) / 12.0;
            double accel = Math.Abs(err) <= stopDist + 0.05 ? -dir * 6.0 : dir * 6.0;
            CarVzFps = Math.Clamp(CarVzFps + accel * dtSec, -10.5, 10.5);
            CarZFt += CarVzFps * dtSec;
            if (err * (targetZ - CarZFt) <= 0.0)
            {
                CarZFt = targetZ; CarVzFps = 0; CurrentFloor = TargetFloor; BeepTriggered = true; DoorState = ElevatorDoorState.Opening;
            }
            HumGain = 0.05 + 0.35 * (Math.Abs(CarVzFps) / 10.5);
        }

        public static TeaRoomAuditResult AuditTeaRoom(double eastDoorFt, double southDoorFt, IReadOnlyList<TeaRoomTable> tables)
        {
            bool eastOk = eastDoorFt is >= 30.0 and <= 40.0;
            bool southOk = southDoorFt is >= 30.0 and <= 40.0;
            int conflicts = 0;
            foreach (var t in tables)
                if (Math.Abs(t.CenterYFt - 200.0) < t.RadiusFt + 12.0) conflicts++;
            bool clear = conflicts == 0;
            return new TeaRoomAuditResult(eastOk, southOk, clear, conflicts, eastOk && southOk && clear);
        }
    }
}

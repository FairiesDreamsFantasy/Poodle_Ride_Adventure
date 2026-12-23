// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (C# 12)

using System;

namespace PoodleRideAdventure.System.Engine.NativeKernels.PortalAndWorldTopology
{
    public enum WorldArea
    {
        RastaManorFoyer = 0, PorterManorFoyer = 1, TeaRoom = 2, DishwasherRoom = 3,
        RuggedPlayField = 4, SimulatedGarden = 5, WandasWarpHouse = 6,
        StorybookDecisionZone = 7, StorybookCourse = 8, PixelGardenGallop = 9
    }

    public enum ElevatorPhase { IdleClosed, Opening, Open, Closing, Moving }
    public enum StorybookTheme { White, Cream, Night }

    public readonly record struct TarcistZone(double CenterXFt, double CenterYFt, double WidthFt, double DepthFt)
    {
        public const double SkyRampWidthFt = 19.5;
        public bool IsValid => double.IsFinite(WidthFt) && double.IsFinite(DepthFt) && Math.Abs(WidthFt - SkyRampWidthFt) <= 1e-6 && DepthFt > 0.0;
        public bool Contains(double xFt, double yFt) =>
            IsValid && xFt >= CenterXFt - WidthFt * 0.5 && xFt <= CenterXFt + WidthFt * 0.5 &&
            yFt >= CenterYFt - DepthFt * 0.5 && yFt <= CenterYFt + DepthFt * 0.5;
    }

    public sealed class PortalSession
    {
        public const int StartingLevel = 0;
        public const int DymondDaisyId = 2;
        public int CurrentLevel { get; } = StartingLevel;
        public WorldArea CurrentArea { get; private set; } = WorldArea.RastaManorFoyer;
        public int ActivePoodleId { get; private set; }
        public bool HotWaterValveOn { get; } = true;
        private int _savedPriorPoodleId = -1;
        private bool _autoSwitched;

        public PortalSession(int initialPoodleId) => ActivePoodleId = initialPoodleId;

        public bool IsAtStartingLevel0 => CurrentLevel == StartingLevel && CurrentArea == WorldArea.RastaManorFoyer;

        public void TransitionArea(WorldArea target)
        {
            var prev = CurrentArea;
            if (target == WorldArea.StorybookDecisionZone)
            {
                CurrentArea = target;
                return;
            }
            if (target == WorldArea.StorybookCourse)
            {
                if (!_autoSwitched && ActivePoodleId != DymondDaisyId)
                {
                    _savedPriorPoodleId = ActivePoodleId;
                    ActivePoodleId = DymondDaisyId;
                    _autoSwitched = true;
                }
                CurrentArea = target;
                return;
            }
            if (target == WorldArea.WandasWarpHouse &&
                (prev == WorldArea.StorybookCourse || prev == WorldArea.StorybookDecisionZone))
            {
                if (_autoSwitched && _savedPriorPoodleId >= 0) ActivePoodleId = _savedPriorPoodleId;
                _savedPriorPoodleId = -1;
                _autoSwitched = false;
                CurrentArea = target;
                return;
            }
            CurrentArea = target;
        }

        public static bool IsStorybookNightHour(int hour24)
        {
            int h = ((hour24 % 24) + 24) % 24;
            return h >= 16 || h < 3;
        }

        public static StorybookTheme ResolveStorybookTheme(int hour24, StorybookTheme userDayTheme) =>
            IsStorybookNightHour(hour24) ? StorybookTheme.Night :
            (userDayTheme == StorybookTheme.Cream ? StorybookTheme.Cream : StorybookTheme.White);
    }

    public sealed class LobbyElevator
    {
        public int CurrentFloor { get; private set; }
        public int TargetFloor { get; private set; }
        public ElevatorPhase Phase { get; private set; } = ElevatorPhase.IdleClosed;
        public double DoorOpenRatio { get; private set; }
        public bool BeepTriggered { get; private set; }
        public bool HumActive { get; private set; }
        private readonly int _minFloor, _maxFloor;
        private double _progress, _timer;

        public LobbyElevator(int startFloor, int minFloor, int maxFloor)
        {
            _minFloor = Math.Min(minFloor, maxFloor);
            _maxFloor = Math.Max(minFloor, maxFloor);
            CurrentFloor = TargetFloor = Math.Clamp(startFloor, _minFloor, _maxFloor);
        }

        public bool RequestFloor(int target)
        {
            if (target < _minFloor || target > _maxFloor) return false;
            TargetFloor = target;
            if (target == CurrentFloor)
            {
                if (Phase is ElevatorPhase.IdleClosed or ElevatorPhase.Closing) Phase = ElevatorPhase.Opening;
            }
            else if (Phase == ElevatorPhase.IdleClosed) { Phase = ElevatorPhase.Moving; _progress = 0; HumActive = true; }
            else if (Phase is ElevatorPhase.Open or ElevatorPhase.Opening) Phase = ElevatorPhase.Closing;
            return true;
        }

        public void Step(double dtSec)
        {
            if (!double.IsFinite(dtSec) || dtSec <= 0.0) return;
            double dt = Math.Clamp(dtSec, 0.0, 0.25);
            BeepTriggered = false;
            switch (Phase)
            {
                case ElevatorPhase.Opening:
                    DoorOpenRatio += dt * 0.85;
                    if (DoorOpenRatio >= 1.0) { DoorOpenRatio = 1.0; Phase = ElevatorPhase.Open; _timer = 0; BeepTriggered = true; }
                    break;
                case ElevatorPhase.Open:
                    _timer += dt;
                    if (_timer >= 3.5 || TargetFloor != CurrentFloor) Phase = ElevatorPhase.Closing;
                    break;
                case ElevatorPhase.Closing:
                    DoorOpenRatio -= dt * 0.85;
                    if (DoorOpenRatio <= 0.0)
                    {
                        DoorOpenRatio = 0.0;
                        if (TargetFloor != CurrentFloor) { Phase = ElevatorPhase.Moving; _progress = 0; HumActive = true; }
                        else { Phase = ElevatorPhase.IdleClosed; HumActive = false; }
                    }
                    break;
                case ElevatorPhase.Moving:
                    HumActive = true;
                    _progress += dt * 0.50;
                    if (_progress >= 1.0)
                    {
                        _progress -= 1.0;
                        CurrentFloor += TargetFloor > CurrentFloor ? 1 : -1;
                        BeepTriggered = true;
                        if (CurrentFloor == TargetFloor) { _progress = 0; HumActive = false; Phase = ElevatorPhase.Opening; }
                    }
                    break;
                default:
                    HumActive = false;
                    break;
            }
        }
    }
}

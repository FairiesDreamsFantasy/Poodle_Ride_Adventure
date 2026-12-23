// SPDX-License-Identifier: GPL-3.0-or-later
// CedellaInputKinematics.cs — C# 12 Cedella Emulated Joystick & Input Context Gate

using System;

namespace PoodleRideAdventure.Engine.Input
{
    public enum InputContext { Gameplay = 0, StorybookUi = 1, InventoryUi = 2, ModalUi = 3 }
    public enum PadAAction { None = 0, Jump = 1, Interact = 2, UiConfirm = 3 }
    public enum UiNavCommand { None = 0, Up = 1, Down = 2, Left = 3, Right = 4 }

    public readonly record struct CedellaStepResult(
        double HeadingDeg, double MoveDxFt, double MoveDyFt,
        bool SnappedMovement, bool AnnounceChanged, int SectorIndex,
        UiNavCommand UiNav, PadAAction PadA, bool TouchDeckVisible);

    public sealed class CedellaInputEngine
    {
        public const double SmoothRotDegPerSec = 180.0;
        public const double DiscreteSnapDeg = 45.0;
        private static readonly string[] SectorNames =
            { "North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest" };

        public double HeadingDeg { get; private set; }
        public int LastSector { get; private set; }
        public bool KeyboardConnected { get; private set; }
        public bool GamepadConnected { get; private set; }
        public bool TouchDeckVisible => !KeyboardConnected && !GamepadConnected;
        public InputContext Context { get; set; } = InputContext.Gameplay;

        public CedellaInputEngine(double initialHeadingDeg = 0.0)
        {
            HeadingDeg = WrapDeg(initialHeadingDeg);
            LastSector = SectorFromDeg(HeadingDeg);
        }

        public static double WrapDeg(double deg)
        {
            double r = deg % 360.0;
            return r < 0.0 ? r + 360.0 : r;
        }

        public static int SectorFromDeg(double deg) =>
            (int)Math.Floor((WrapDeg(deg) + 22.5) / 45.0) % 8;

        public static string SectorName(int sector) =>
            sector is >= 0 and < 8 ? SectorNames[sector] : "Unknown";

        public void SetHardwarePresence(bool keyboard, bool gamepad)
        {
            KeyboardConnected = keyboard;
            GamepadConnected = gamepad;
        }

        public CedellaStepResult Step(
            bool num1, bool num2, bool num3, bool num4, bool num6, bool num7, bool num8, bool num9,
            bool arrowUp, bool arrowDown, bool arrowLeft, bool arrowRight,
            bool gamepadA, bool nearInteractable,
            double speedFps, double discreteStepFt, double dtSec)
        {
            if (Context != InputContext.Gameplay)
            {
                var nav = arrowUp ? UiNavCommand.Up : arrowDown ? UiNavCommand.Down :
                          arrowLeft ? UiNavCommand.Left : arrowRight ? UiNavCommand.Right : UiNavCommand.None;
                return new CedellaStepResult(
                    HeadingDeg, 0, 0, false, false, LastSector, nav,
                    gamepadA ? PadAAction.UiConfirm : PadAAction.None, TouchDeckVisible);
            }

            double rotDir = (num6 ? 1.0 : 0.0) - (num4 ? 1.0 : 0.0);
            if (rotDir != 0.0)
                HeadingDeg = WrapDeg(HeadingDeg + rotDir * SmoothRotDegPerSec * dtSec);

            if (arrowLeft)
                HeadingDeg = WrapDeg(Math.Round(HeadingDeg / DiscreteSnapDeg) * DiscreteSnapDeg - DiscreteSnapDeg);
            if (arrowRight)
                HeadingDeg = WrapDeg(Math.Round(HeadingDeg / DiscreteSnapDeg) * DiscreteSnapDeg + DiscreteSnapDeg);

            int newSector = SectorFromDeg(HeadingDeg);
            bool announced = newSector != LastSector;
            LastSector = newSector;

            double fwd = (num8 ? 1 : 0) - (num2 ? 1 : 0) + (num9 ? 1 : 0) + (num7 ? 1 : 0) - (num3 ? 1 : 0) - (num1 ? 1 : 0);
            double strafe = (num9 ? 1 : 0) - (num7 ? 1 : 0) + (num3 ? 1 : 0) - (num1 ? 1 : 0);
            double rad = HeadingDeg * (Math.PI / 180.0);
            double fwdX = Math.Sin(rad), fwdY = Math.Cos(rad);
            double rightX = Math.Cos(rad), rightY = -Math.Sin(rad);

            double dx = 0, dy = 0;
            bool snapped = false;
            double mag = Math.Hypot(fwd, strafe);
            if (mag > 1e-6)
            {
                if (mag > 1.0) { fwd /= mag; strafe /= mag; }
                double dist = speedFps * dtSec;
                dx = (fwd * fwdX + strafe * rightX) * dist;
                dy = (fwd * fwdY + strafe * rightY) * dist;
            }
            else if (arrowUp || arrowDown)
            {
                double dir = arrowUp ? 1.0 : -1.0;
                dx = fwdX * discreteStepFt * dir;
                dy = fwdY * discreteStepFt * dir;
                snapped = true;
            }

            var padA = gamepadA ? (nearInteractable ? PadAAction.Interact : PadAAction.Jump) : PadAAction.None;
            return new CedellaStepResult(HeadingDeg, dx, dy, snapped, announced, LastSector, UiNavCommand.None, padA, TouchDeckVisible);
        }
    }
}

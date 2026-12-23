// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Cedella Emulated Joystick Native Bridge (C# 12)
// Mirrors Cedella 180 deg/s smooth rotation, 45 deg compass announcements,
// non-snapping movement, independent Arrow snaps, and UI-mode lock.

using System;

namespace PoodleRideAdventure.System.Input.Keyboard
{
    [Flags]
    public enum KeyboardBitmask : uint
    {
        None       = 0,
        Numpad1    = 1u << 0,
        Numpad2    = 1u << 1,
        Numpad3    = 1u << 2,
        Numpad4    = 1u << 3,
        Numpad6    = 1u << 4,
        Numpad7    = 1u << 5,
        Numpad8    = 1u << 6,
        Numpad9    = 1u << 7,
        ArrowUp    = 1u << 8,
        ArrowDown  = 1u << 9,
        ArrowLeft  = 1u << 10,
        ArrowRight = 1u << 11,
        KeyW       = 1u << 12,
        KeyA       = 1u << 13,
        KeyS       = 1u << 14,
        KeyD       = 1u << 15
    }

    public enum CompassSector : byte
    {
        North = 0,
        Northeast = 1,
        East = 2,
        Southeast = 3,
        South = 4,
        Southwest = 5,
        West = 6,
        Northwest = 7
    }

    public enum UiNavIntent : byte
    {
        None = 0,
        Up = 1,
        Down = 2,
        Left = 3,
        Right = 4
    }

    public readonly struct CedellaStepOutput
    {
        public double HeadingDeg { get; init; }
        public double WorldDeltaX { get; init; }
        public double WorldDeltaY { get; init; }
        public bool NonSnappingActive { get; init; }
        public bool AnnounceHeading { get; init; }
        public CompassSector AnnouncedSector { get; init; }
        public UiNavIntent UiNav { get; init; }
        public byte GaitTier { get; init; }
    }

    public sealed class CedellaJoystickBridge
    {
        public const double SmoothRotDegPerSec = 180.0;
        public const double DiscreteSnapDeg = 45.0;
        public const double SectorHysteresisDeg = 4.0;

        private static readonly string[] SectorLabels =
        {
            "North", "Northeast", "East", "Southeast",
            "South", "Southwest", "West", "Northwest"
        };

        private double _headingDeg;
        private CompassSector _lastAnnounced;
        private KeyboardBitmask _prevMask;
        private byte _gaitTier = 2;
        private bool _uiMode;

        public CedellaJoystickBridge(double initialHeadingDeg = 0.0)
        {
            _headingDeg = WrapAngleDeg(initialHeadingDeg);
            _lastAnnounced = SectorFromDeg(_headingDeg);
        }

        public static double WrapAngleDeg(double deg)
        {
            double w = deg % 360.0;
            if (w < 0.0) w += 360.0;
            return w >= 360.0 ? 0.0 : w;
        }

        public static CompassSector SectorFromDeg(double deg)
        {
            double norm = WrapAngleDeg(deg);
            int idx = (int)Math.Floor((norm + 22.5) / 45.0) % 8;
            return (CompassSector)idx;
        }

        public static string GetSectorLabel(CompassSector sector) =>
            SectorLabels[(int)sector & 7];

        public void SetUiMode(bool active) => _uiMode = active;

        public void AdjustGait(int delta)
        {
            _gaitTier = (byte)Math.Clamp(_gaitTier + delta, 0, 5);
        }

        public CedellaStepOutput Step(KeyboardBitmask mask, double dtSec, double baseSpeedFps)
        {
            KeyboardBitmask rising = mask & ~_prevMask;

            if (_uiMode)
            {
                UiNavIntent nav = UiNavIntent.None;
                if (rising.HasFlag(KeyboardBitmask.ArrowUp)) nav = UiNavIntent.Up;
                else if (rising.HasFlag(KeyboardBitmask.ArrowDown)) nav = UiNavIntent.Down;
                else if (rising.HasFlag(KeyboardBitmask.ArrowLeft)) nav = UiNavIntent.Left;
                else if (rising.HasFlag(KeyboardBitmask.ArrowRight)) nav = UiNavIntent.Right;

                _prevMask = mask;
                return new CedellaStepOutput
                {
                    HeadingDeg = _headingDeg,
                    AnnouncedSector = _lastAnnounced,
                    UiNav = nav,
                    GaitTier = _gaitTier
                };
            }

            double dt = Math.Clamp(dtSec, 0.0, 0.25);
            double speed = Math.Max(0.0, baseSpeedFps);
            bool nonSnapping = false;
            bool announce = false;

            bool smoothLeft = mask.HasFlag(KeyboardBitmask.Numpad4);
            bool smoothRight = mask.HasFlag(KeyboardBitmask.Numpad6);
            if (smoothLeft != smoothRight)
            {
                double dir = smoothRight ? 1.0 : -1.0;
                _headingDeg = WrapAngleDeg(_headingDeg + dir * SmoothRotDegPerSec * dt);
                nonSnapping = true;

                CompassSector candidate = SectorFromDeg(_headingDeg);
                if (candidate != _lastAnnounced)
                {
                    double center = (int)candidate * 45.0;
                    double diff = Math.Abs((( _headingDeg - center + 540.0) % 360.0) - 180.0);
                    if (diff <= (22.5 - SectorHysteresisDeg))
                    {
                        _lastAnnounced = candidate;
                        announce = true;
                    }
                }
            }

            bool snapLeft = rising.HasFlag(KeyboardBitmask.ArrowLeft);
            bool snapRight = rising.HasFlag(KeyboardBitmask.ArrowRight);
            if (snapLeft != snapRight)
            {
                double step = snapRight ? DiscreteSnapDeg : -DiscreteSnapDeg;
                _headingDeg = WrapAngleDeg(Math.Round((_headingDeg + step) / DiscreteSnapDeg) * DiscreteSnapDeg);
                _lastAnnounced = SectorFromDeg(_headingDeg);
                announce = true;
            }

            double localFwd = 0.0;
            double localRight = 0.0;
            bool cedellaMove = false;

            if (mask.HasFlag(KeyboardBitmask.Numpad8)) { localFwd += 1.0; cedellaMove = true; }
            if (mask.HasFlag(KeyboardBitmask.Numpad2)) { localFwd -= 1.0; cedellaMove = true; }
            if (mask.HasFlag(KeyboardBitmask.Numpad7)) { localFwd += 1.0; localRight -= 1.0; cedellaMove = true; }
            if (mask.HasFlag(KeyboardBitmask.Numpad9)) { localFwd += 1.0; localRight += 1.0; cedellaMove = true; }
            if (mask.HasFlag(KeyboardBitmask.Numpad1)) { localFwd -= 1.0; localRight -= 1.0; cedellaMove = true; }
            if (mask.HasFlag(KeyboardBitmask.Numpad3)) { localFwd -= 1.0; localRight += 1.0; cedellaMove = true; }

            if (!cedellaMove)
            {
                if (mask.HasFlag(KeyboardBitmask.ArrowUp) || mask.HasFlag(KeyboardBitmask.KeyW)) localFwd += 1.0;
                if (mask.HasFlag(KeyboardBitmask.ArrowDown) || mask.HasFlag(KeyboardBitmask.KeyS)) localFwd -= 1.0;
                if (mask.HasFlag(KeyboardBitmask.KeyD)) localRight += 1.0;
                if (mask.HasFlag(KeyboardBitmask.KeyA)) localRight -= 1.0;
            }
            else
            {
                nonSnapping = true;
            }

            double dx = 0.0;
            double dy = 0.0;
            double mag = Math.Sqrt(localFwd * localFwd + localRight * localRight);
            if (mag > 1e-6)
            {
                double nf = localFwd / mag;
                double nr = localRight / mag;
                double rad = _headingDeg * (Math.PI / 180.0);
                double dist = speed * dt;
                dx = (nf * Math.Sin(rad) + nr * Math.Cos(rad)) * dist;
                dy = (nf * -Math.Cos(rad) + nr * Math.Sin(rad)) * dist;
            }

            _prevMask = mask;
            return new CedellaStepOutput
            {
                HeadingDeg = _headingDeg,
                WorldDeltaX = dx,
                WorldDeltaY = dy,
                NonSnappingActive = nonSnapping,
                AnnounceHeading = announce,
                AnnouncedSector = _lastAnnounced,
                UiNav = UiNavIntent.None,
                GaitTier = _gaitTier
            };
        }
    }
}

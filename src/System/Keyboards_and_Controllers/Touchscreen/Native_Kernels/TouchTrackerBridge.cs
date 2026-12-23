// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Multi-Touch Tracker & Touch Deck Native Bridge (C# 12)

using System;

namespace PoodleRideAdventure.System.Input.Touchscreen
{
    public enum TouchZoneRole : byte
    {
        None = 0,
        Thumbstick = 1,
        ActionButton = 2,
        DeckToggle = 3,
        PauseButton = 4
    }

    public readonly struct TouchButtonRect
    {
        public ushort ActionId { get; init; }
        public TouchZoneRole Role { get; init; }
        public float X { get; init; }
        public float Y { get; init; }
        public float Width { get; init; }
        public float Height { get; init; }
        public bool RequiresExpanded { get; init; }
    }

    public readonly struct ThumbstickZone
    {
        public float CenterX { get; init; }
        public float CenterY { get; init; }
        public float OuterRadiusPx { get; init; }
        public float InnerDeadzonePx { get; init; }
    }

    public readonly struct TouchDeckFrame
    {
        public float StickX { get; init; }
        public float StickY { get; init; }
        public float StickMagnitude { get; init; }
        public uint ActiveButtonMask { get; init; }
        public byte ActiveFingerCount { get; init; }
        public bool SuppressedByHardware { get; init; }
    }

    public sealed class TouchTrackerBridge
    {
        public const int MaxPointers = 10;
        public const int MaxButtons = 16;
        public const float PalmRejectRadiusPx = 42.0f;
        public const float VelocityAlpha = 0.35f;

        private struct Slot
        {
            public bool Active;
            public bool PalmRejected;
            public int PointerId;
            public float CurrX;
            public float CurrY;
            public float VelX;
            public float VelY;
            public double LastTsMs;
            public TouchZoneRole Role;
            public ushort ActionId;
        }

        private readonly Slot[] _slots = new Slot[MaxPointers];
        private readonly TouchButtonRect[] _buttons = new TouchButtonRect[MaxButtons];
        private int _buttonCount;
        private readonly ThumbstickZone _stick;
        private bool _deckExpanded;
        private bool _hardwareConnected;

        public TouchTrackerBridge(ThumbstickZone stick)
        {
            float outer = Math.Max(16f, stick.OuterRadiusPx);
            float inner = Math.Clamp(stick.InnerDeadzonePx, 0f, outer - 4f);
            _stick = new ThumbstickZone
            {
                CenterX = stick.CenterX,
                CenterY = stick.CenterY,
                OuterRadiusPx = outer,
                InnerDeadzonePx = inner
            };
        }

        public bool DeckExpanded => _deckExpanded;

        public void SetHardwareConnected(bool connected)
        {
            _hardwareConnected = connected;
            if (connected)
            {
                Array.Clear(_slots, 0, _slots.Length);
            }
        }

        public void SetDeckExpanded(bool expanded) => _deckExpanded = expanded;

        public bool RegisterButton(in TouchButtonRect btn)
        {
            if (_buttonCount >= MaxButtons) return false;
            _buttons[_buttonCount++] = btn;
            return true;
        }

        public bool PointerDown(int pointerId, float x, float y, float radiusPx, double tsMs)
        {
            if (_hardwareConnected) return false;
            int idx = FindPointer(pointerId);
            if (idx < 0) idx = FindFree();
            if (idx < 0) return false;

            bool palm = radiusPx > PalmRejectRadiusPx;
            var slot = new Slot
            {
                Active = true,
                PalmRejected = palm,
                PointerId = pointerId,
                CurrX = x,
                CurrY = y,
                LastTsMs = tsMs,
                Role = TouchZoneRole.None
            };

            if (!palm)
            {
                if (HitStick(x, y))
                {
                    slot.Role = TouchZoneRole.Thumbstick;
                }
                else
                {
                    for (int i = 0; i < _buttonCount; i++)
                    {
                        ref readonly var btn = ref _buttons[i];
                        if (btn.RequiresExpanded && !_deckExpanded) continue;
                        if (x >= btn.X && x <= btn.X + btn.Width && y >= btn.Y && y <= btn.Y + btn.Height)
                        {
                            slot.Role = btn.Role;
                            slot.ActionId = btn.ActionId;
                            break;
                        }
                    }
                }
            }

            _slots[idx] = slot;
            return true;
        }

        public bool PointerMove(int pointerId, float x, float y, float radiusPx, double tsMs)
        {
            if (_hardwareConnected) return false;
            int idx = FindPointer(pointerId);
            if (idx < 0) return false;

            ref var slot = ref _slots[idx];
            double dtMs = tsMs - slot.LastTsMs;
            if (dtMs > 0.5)
            {
                float dtSec = (float)(dtMs / 1000.0);
                float vx = (x - slot.CurrX) / dtSec;
                float vy = (y - slot.CurrY) / dtSec;
                slot.VelX += VelocityAlpha * (vx - slot.VelX);
                slot.VelY += VelocityAlpha * (vy - slot.VelY);
            }
            slot.CurrX = x;
            slot.CurrY = y;
            slot.LastTsMs = tsMs;
            if (radiusPx > PalmRejectRadiusPx) slot.PalmRejected = true;
            return true;
        }

        public bool PointerUp(int pointerId)
        {
            int idx = FindPointer(pointerId);
            if (idx < 0) return false;
            _slots[idx] = default;
            return true;
        }

        public TouchDeckFrame Evaluate()
        {
            if (_hardwareConnected)
            {
                return new TouchDeckFrame { SuppressedByHardware = true };
            }

            float sx = 0f, sy = 0f, smag = 0f;
            uint mask = 0u;
            byte fingers = 0;
            float span = Math.Max(1f, _stick.OuterRadiusPx - _stick.InnerDeadzonePx);

            for (int i = 0; i < MaxPointers; i++)
            {
                ref readonly var s = ref _slots[i];
                if (!s.Active || s.PalmRejected) continue;
                fingers++;

                if (s.Role == TouchZoneRole.Thumbstick)
                {
                    float dx = s.CurrX - _stick.CenterX;
                    float dy = s.CurrY - _stick.CenterY;
                    float dist = MathF.Sqrt(dx * dx + dy * dy);
                    if (dist > _stick.InnerDeadzonePx && dist > 1e-5f)
                    {
                        float norm = Math.Clamp((dist - _stick.InnerDeadzonePx) / span, 0f, 1f);
                        sx = (dx / dist) * norm;
                        sy = (dy / dist) * norm;
                        smag = norm;
                    }
                }
                else if (s.Role != TouchZoneRole.None && s.ActionId < 32)
                {
                    mask |= (1u << s.ActionId);
                }
            }

            return new TouchDeckFrame
            {
                StickX = sx,
                StickY = sy,
                StickMagnitude = smag,
                ActiveButtonMask = mask,
                ActiveFingerCount = fingers,
                SuppressedByHardware = false
            };
        }

        private bool HitStick(float x, float y)
        {
            float dx = x - _stick.CenterX;
            float dy = y - _stick.CenterY;
            float r = _stick.OuterRadiusPx * 1.25f;
            return (dx * dx + dy * dy) <= (r * r);
        }

        private int FindPointer(int pointerId)
        {
            for (int i = 0; i < MaxPointers; i++)
            {
                if (_slots[i].Active && _slots[i].PointerId == pointerId) return i;
            }
            return -1;
        }

        private int FindFree()
        {
            for (int i = 0; i < MaxPointers; i++)
            {
                if (!_slots[i].Active) return i;
            }
            return -1;
        }
    }
}

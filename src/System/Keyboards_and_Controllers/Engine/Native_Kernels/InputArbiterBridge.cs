// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Unified Input Arbiter Native Bridge (C# 12)
// Mirrors C11/C++20 deterministic ring buffer and hardware/touch modality hysteresis.

using System;
using System.Runtime.InteropServices;

namespace PoodleRideAdventure.System.Input.Engine
{
    public enum InputModality : byte
    {
        None = 0,
        Keyboard = 1,
        Gamepad = 2,
        Touchscreen = 3
    }

    public enum UiInputContext : byte
    {
        Gameplay = 0,
        Storybook = 1,
        Inventory = 2,
        Modal = 3,
        Paused = 4
    }

    [StructLayout(LayoutKind.Sequential)]
    public struct NativeInputEvent
    {
        public ulong TimestampUs;
        public uint SequenceId;
        public ushort ActionId;
        public InputModality Modality;
        public byte Pressed;
        public float AnalogValue;
        public float AxisX;
        public float AxisY;
    }

    public readonly struct ActionFrameSnapshot
    {
        public uint HeldMask { get; init; }
        public uint PressedEdgeMask { get; init; }
        public uint ReleasedEdgeMask { get; init; }
        public float MoveVectorX { get; init; }
        public float MoveVectorY { get; init; }
        public float TurnRateNorm { get; init; }
        public bool TouchControlsVisible { get; init; }
        public bool GameplayMovementAllowed { get; init; }
        public InputModality ActiveModality { get; init; }
    }

    public sealed class InputArbiterBridge
    {
        public const int RingCapacity = 64;
        public const int RingMask = RingCapacity - 1;
        public const int MaxActionSlots = 32;
        public const double HardwareHysteresisMs = 250.0;
        public const double FixedStepMs = 1000.0 / 60.0;

        private readonly NativeInputEvent[] _ring = new NativeInputEvent[RingCapacity];
        private readonly float[] _analog = new float[MaxActionSlots];

        private uint _head;
        private uint _tail;
        private uint _dropped;
        private uint _prevHeldMask;
        private uint _currHeldMask;
        private float _axisX;
        private float _axisY;
        private double _accumulatorMs;

        private readonly bool _touchCapable;
        private bool _keyboardConnected;
        private bool _gamepadConnected;
        private bool _touchDeckVisible;
        private bool _touchDeckExpanded;
        private double _lastHardwareMs = -10000.0;
        private InputModality _activeModality;
        private UiInputContext _uiContext = UiInputContext.Gameplay;

        public InputArbiterBridge(bool touchCapable)
        {
            _touchCapable = touchCapable;
            _touchDeckVisible = touchCapable;
            _activeModality = touchCapable ? InputModality.Touchscreen : InputModality.Keyboard;
        }

        public uint DroppedCount => _dropped;
        public bool TouchDeckExpanded => _touchDeckExpanded;

        public void SetHardwarePresence(bool keyboardConnected, bool gamepadConnected, double nowMs)
        {
            bool hadHardware = _keyboardConnected || _gamepadConnected;
            bool hasHardware = keyboardConnected || gamepadConnected;

            _keyboardConnected = keyboardConnected;
            _gamepadConnected = gamepadConnected;

            if (hasHardware)
            {
                _touchDeckVisible = false;
                _lastHardwareMs = nowMs;
                _activeModality = gamepadConnected ? InputModality.Gamepad : InputModality.Keyboard;
            }
            else if (hadHardware && _touchCapable)
            {
                _touchDeckVisible = true;
                _activeModality = InputModality.Touchscreen;
            }
        }

        public void SetUiContext(UiInputContext context)
        {
            _uiContext = context;
            if (context != UiInputContext.Gameplay)
            {
                for (int slot = 0; slot < 6; slot++)
                {
                    _currHeldMask &= ~(1u << slot);
                    _analog[slot] = 0f;
                }
                _axisX = 0f;
                _axisY = 0f;
            }
        }

        public void ToggleTouchDeckExpanded()
        {
            _touchDeckExpanded = !_touchDeckExpanded;
        }

        public bool Enqueue(in NativeInputEvent evt)
        {
            if ((_head - _tail) >= RingCapacity)
            {
                _dropped++;
                return false;
            }
            _ring[_head & RingMask] = evt;
            _head++;
            return true;
        }

        public bool ShouldShowTouchControls(double nowMs)
        {
            if (!_touchCapable || _keyboardConnected || _gamepadConnected)
            {
                return false;
            }
            if ((nowMs - _lastHardwareMs) < HardwareHysteresisMs)
            {
                return false;
            }
            return _touchDeckVisible;
        }

        public ActionFrameSnapshot Step(double deltaMs, double nowMs)
        {
            while (_tail != _head)
            {
                ref readonly var evt = ref _ring[_tail & RingMask];
                ApplyEvent(in evt, nowMs);
                _tail++;
            }

            double clamped = Math.Clamp(deltaMs, 0.0, 200.0);
            _accumulatorMs += clamped;
            int ticks = 0;
            while (_accumulatorMs >= FixedStepMs && ticks < 8)
            {
                _accumulatorMs -= FixedStepMs;
                ticks++;
            }

            uint prev = _prevHeldMask;
            uint curr = _currHeldMask;
            bool allowMove = _uiContext == UiInputContext.Gameplay;

            float vx = 0f;
            float vy = 0f;
            float turn = 0f;

            if (allowMove)
            {
                float fwd = _analog[0] - _analog[1];
                float strafe = _analog[5] - _analog[4];
                vx = strafe + _axisX;
                vy = fwd + _axisY;
                float mag = MathF.Sqrt(vx * vx + vy * vy);
                if (mag > 1f)
                {
                    vx /= mag;
                    vy /= mag;
                }
                turn = Math.Clamp(_analog[3] - _analog[2], -1f, 1f);
            }

            _prevHeldMask = curr;

            return new ActionFrameSnapshot
            {
                HeldMask = curr,
                PressedEdgeMask = curr & ~prev,
                ReleasedEdgeMask = ~curr & prev,
                MoveVectorX = vx,
                MoveVectorY = vy,
                TurnRateNorm = turn,
                TouchControlsVisible = ShouldShowTouchControls(nowMs),
                GameplayMovementAllowed = allowMove,
                ActiveModality = _activeModality
            };
        }

        private void ApplyEvent(in NativeInputEvent evt, double nowMs)
        {
            if (evt.Modality == InputModality.Keyboard || evt.Modality == InputModality.Gamepad)
            {
                _lastHardwareMs = nowMs;
                _touchDeckVisible = false;
                _activeModality = evt.Modality;
            }
            else if (evt.Modality == InputModality.Touchscreen)
            {
                if (!_keyboardConnected && !_gamepadConnected && (nowMs - _lastHardwareMs) >= HardwareHysteresisMs)
                {
                    _touchDeckVisible = true;
                    _activeModality = InputModality.Touchscreen;
                }
            }

            bool movementBlocked = _uiContext != UiInputContext.Gameplay && evt.ActionId <= 5;
            if (evt.ActionId < MaxActionSlots && !movementBlocked)
            {
                uint bit = 1u << evt.ActionId;
                if (evt.Pressed != 0)
                {
                    _currHeldMask |= bit;
                    _analog[evt.ActionId] = Math.Clamp(evt.AnalogValue > 0f ? evt.AnalogValue : 1f, 0f, 1f);
                }
                else
                {
                    _currHeldMask &= ~bit;
                    _analog[evt.ActionId] = 0f;
                }
            }

            if (_uiContext == UiInputContext.Gameplay)
            {
                _axisX = Math.Clamp(evt.AxisX, -1f, 1f);
                _axisY = Math.Clamp(evt.AxisY, -1f, 1f);
            }
        }
    }
}

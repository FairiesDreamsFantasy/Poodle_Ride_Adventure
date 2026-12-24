// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Gamepad Physics & Dual-Role 'A' Bridge (C# 12)

using System;

namespace PoodleRideAdventure.System.Input.GameControllers
{
    public enum GamepadVendor : byte
    {
        Xbox = 0,
        Nintendo = 1,
        PlayStation = 2,
        GenericHid = 3
    }

    public enum ButtonAResolution : byte
    {
        Idle = 0,
        Jump = 1,
        Interact = 2,
        UiConfirm = 3
    }

    public readonly struct StickCurve
    {
        public float InnerDeadzone { get; init; }
        public float OuterSaturation { get; init; }
        public float CubicBlend { get; init; }

        public static StickCurve Default => new()
        {
            InnerDeadzone = 0.14f,
            OuterSaturation = 0.94f,
            CubicBlend = 0.45f
        };
    }

    public readonly struct ShapedStickOutput
    {
        public float X { get; init; }
        public float Y { get; init; }
        public float Magnitude { get; init; }
        public float AngleRad { get; init; }
    }

    public readonly struct HapticCommand
    {
        public float LowFreq { get; init; }
        public float HighFreq { get; init; }
        public float DurationMs { get; init; }
        public bool Throttled { get; init; }
    }

    public sealed class GamepadPhysicsBridge
    {
        public const float TriggerPressThreshold = 0.45f;
        public const float TriggerReleaseThreshold = 0.25f;
        public const float MaxHapticIntensity = 0.85f;
        public const float MaxHapticDurationMs = 450.0f;

        private readonly GamepadVendor _vendor;
        private bool _leftTrigEngaged;
        private float _leftTrigFiltered;
        private bool _rightTrigEngaged;
        private float _rightTrigFiltered;
        private bool _prevAPressed;
        private float _thermalLoad;

        public GamepadPhysicsBridge(GamepadVendor vendor = GamepadVendor.Xbox)
        {
            _vendor = vendor;
        }

        public GamepadVendor Vendor => _vendor;
        public float ThermalLoad => _thermalLoad;

        public static ShapedStickOutput ShapeStick(float rawX, float rawY, StickCurve curve)
        {
            float inner = Math.Clamp(curve.InnerDeadzone, 0f, 0.5f);
            float outer = Math.Clamp(curve.OuterSaturation, inner + 0.05f, 1f);
            float blend = Math.Clamp(curve.CubicBlend, 0f, 1f);

            float rx = Math.Clamp(rawX, -1f, 1f);
            float ry = Math.Clamp(rawY, -1f, 1f);
            float mag = MathF.Sqrt(rx * rx + ry * ry);

            if (mag <= inner || mag < 1e-6f)
            {
                return default;
            }

            float norm = Math.Clamp((mag - inner) / (outer - inner), 0f, 1f);
            float shaped = (1f - blend) * norm + blend * norm * norm * norm;
            float inv = 1f / mag;

            float sx = rx * inv * shaped;
            float sy = ry * inv * shaped;
            return new ShapedStickOutput
            {
                X = sx,
                Y = sy,
                Magnitude = shaped,
                AngleRad = MathF.Atan2(sy, sx)
            };
        }

        public static bool ExtractPrimaryA(GamepadVendor vendor, uint rawButtonMask)
        {
            if (vendor == GamepadVendor.Nintendo)
            {
                return ((rawButtonMask & (1u << 1)) != 0u) || ((rawButtonMask & (1u << 0)) != 0u);
            }
            return (rawButtonMask & (1u << 0)) != 0u;
        }

        public bool UpdateLeftTrigger(float rawValue, float alpha = 0.35f) =>
            UpdateTrigger(ref _leftTrigEngaged, ref _leftTrigFiltered, rawValue, alpha);

        public bool UpdateRightTrigger(float rawValue, float alpha = 0.35f) =>
            UpdateTrigger(ref _rightTrigEngaged, ref _rightTrigFiltered, rawValue, alpha);

        public ButtonAResolution ResolveButtonA(
            uint rawButtonMask,
            bool uiModalActive,
            bool interactableInRange,
            bool grounded)
        {
            bool curr = ExtractPrimaryA(_vendor, rawButtonMask);
            bool rising = curr && !_prevAPressed;
            _prevAPressed = curr;

            if (!rising) return ButtonAResolution.Idle;
            if (uiModalActive) return ButtonAResolution.UiConfirm;
            if (interactableInRange) return ButtonAResolution.Interact;
            return grounded ? ButtonAResolution.Jump : ButtonAResolution.Idle;
        }

        public HapticCommand ShapeHaptics(
            float requestedLow,
            float requestedHigh,
            float requestedDurationMs,
            float dtSec)
        {
            float dt = Math.Clamp(dtSec, 0f, 1f);
            _thermalLoad *= MathF.Exp(-dt / 2.5f);

            float low = Math.Clamp(requestedLow, 0f, MaxHapticIntensity);
            float high = Math.Clamp(requestedHigh, 0f, MaxHapticIntensity);
            float dur = Math.Clamp(requestedDurationMs, 0f, MaxHapticDurationMs);

            bool throttled = false;
            if (_thermalLoad > 0.75f)
            {
                float scale = Math.Clamp(1f - (_thermalLoad - 0.75f) * 2.5f, 0.2f, 1f);
                low *= scale;
                high *= scale;
                throttled = true;
            }

            float energy = 0.5f * (low + high) * (dur / 1000f);
            _thermalLoad = Math.Clamp(_thermalLoad + energy, 0f, 1.2f);

            return new HapticCommand
            {
                LowFreq = low,
                HighFreq = high,
                DurationMs = dur,
                Throttled = throttled
            };
        }

        private static bool UpdateTrigger(ref bool engaged, ref float filtered, float rawValue, float alpha)
        {
            float clamped = Math.Clamp(rawValue, 0f, 1f);
            float a = Math.Clamp(alpha, 0.05f, 1f);
            filtered += a * (clamped - filtered);

            if (!engaged && filtered >= TriggerPressThreshold) engaged = true;
            else if (engaged && filtered <= TriggerReleaseThreshold) engaged = false;
            return engaged;
        }
    }
}

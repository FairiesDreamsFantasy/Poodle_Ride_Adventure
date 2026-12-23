// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Gamepad Physics & Dual-Role 'A' Runtime (Go)

package gamepadkernel

import "math"

const (
	TriggerPressThresh   = 0.45
	TriggerReleaseThresh = 0.25
	MaxHapticIntensity   = 0.85
	MaxHapticDurationMs  = 450.0
)

type Vendor uint8

const (
	VendorXbox Vendor = iota
	VendorNintendo
	VendorPlayStation
	VendorGenericHid
)

type ButtonAResolution uint8

const (
	ButtonAIdle ButtonAResolution = iota
	ButtonAJump
	ButtonAInteract
	ButtonAUiConfirm
)

type StickConfig struct {
	InnerDeadzone   float64
	OuterSaturation float64
	CubicBlend      float64
}

type ShapedStick struct {
	X         float64
	Y         float64
	Magnitude float64
	AngleRad  float64
}

type HapticCommand struct {
	LowFreq    float64
	HighFreq   float64
	DurationMs float64
	Throttled  bool
}

type GamepadPhysics struct {
	vendor        Vendor
	leftEngaged   bool
	leftFiltered  float64
	rightEngaged  bool
	rightFiltered float64
	prevAPressed  bool
	thermalLoad   float64
}

func clampF64(v, lo, hi float64) float64 {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func NewGamepadPhysics(v Vendor) *GamepadPhysics {
	return &GamepadPhysics{vendor: v}
}

func ShapeStick(rawX, rawY float64, cfg StickConfig) ShapedStick {
	inner := clampF64(cfg.InnerDeadzone, 0.0, 0.5)
	outer := clampF64(cfg.OuterSaturation, inner+0.05, 1.0)
	blend := clampF64(cfg.CubicBlend, 0.0, 1.0)

	rx := clampF64(rawX, -1.0, 1.0)
	ry := clampF64(rawY, -1.0, 1.0)
	mag := math.Hypot(rx, ry)

	if mag <= inner || mag < 1e-6 {
		return ShapedStick{}
	}

	norm := clampF64((mag-inner)/(outer-inner), 0.0, 1.0)
	shaped := (1.0-blend)*norm + blend*(norm*norm*norm)
	inv := 1.0 / mag
	sx := rx * inv * shaped
	sy := ry * inv * shaped
	return ShapedStick{
		X:         sx,
		Y:         sy,
		Magnitude: shaped,
		AngleRad:  math.Atan2(sy, sx),
	}
}

func ExtractPrimaryA(v Vendor, rawMask uint32) bool {
	if v == VendorNintendo {
		return (rawMask&(1<<1)) != 0 || (rawMask&(1<<0)) != 0
	}
	return (rawMask & (1 << 0)) != 0
}

func updateTriggerChannel(engaged *bool, filtered *float64, raw, alpha float64) bool {
	clamped := clampF64(raw, 0.0, 1.0)
	a := clampF64(alpha, 0.05, 1.0)
	*filtered += a * (clamped - *filtered)
	if !*engaged && *filtered >= TriggerPressThresh {
		*engaged = true
	} else if *engaged && *filtered <= TriggerReleaseThresh {
		*engaged = false
	}
	return *engaged
}

func (g *GamepadPhysics) UpdateLeftTrigger(raw, alpha float64) bool {
	return updateTriggerChannel(&g.leftEngaged, &g.leftFiltered, raw, alpha)
}

func (g *GamepadPhysics) UpdateRightTrigger(raw, alpha float64) bool {
	return updateTriggerChannel(&g.rightEngaged, &g.rightFiltered, raw, alpha)
}

func (g *GamepadPhysics) ResolveButtonA(rawMask uint32, uiModal, interactable, grounded bool) ButtonAResolution {
	curr := ExtractPrimaryA(g.vendor, rawMask)
	rising := curr && !g.prevAPressed
	g.prevAPressed = curr

	if !rising {
		return ButtonAIdle
	}
	if uiModal {
		return ButtonAUiConfirm
	}
	if interactable {
		return ButtonAInteract
	}
	if grounded {
		return ButtonAJump
	}
	return ButtonAIdle
}

func (g *GamepadPhysics) ShapeHaptics(reqLow, reqHigh, reqDurMs, dtSec float64) HapticCommand {
	dt := clampF64(dtSec, 0.0, 1.0)
	g.thermalLoad *= math.Exp(-dt / 2.5)

	low := clampF64(reqLow, 0.0, MaxHapticIntensity)
	high := clampF64(reqHigh, 0.0, MaxHapticIntensity)
	dur := clampF64(reqDurMs, 0.0, MaxHapticDurationMs)

	throttled := false
	if g.thermalLoad > 0.75 {
		scale := clampF64(1.0-(g.thermalLoad-0.75)*2.5, 0.2, 1.0)
		low *= scale
		high *= scale
		throttled = true
	}

	energy := 0.5 * (low + high) * (dur / 1000.0)
	g.thermalLoad = clampF64(g.thermalLoad+energy, 0.0, 1.2)
	return HapticCommand{
		LowFreq:    low,
		HighFreq:   high,
		DurationMs: dur,
		Throttled:  throttled,
	}
}

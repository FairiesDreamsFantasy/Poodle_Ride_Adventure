// SPDX-License-Identifier: GPL-3.0-or-later
// Package cedella implements Cedella emulated joystick kinematics & input routing.
package cedella

import "math"

const (
	SmoothRotDegPerSec = 180.0
	DiscreteSnapDeg    = 45.0

	CtxGameplay    = 0
	CtxStorybookUI = 1
	CtxInventoryUI = 2
	CtxModalUI     = 3
)

type Controller struct {
	HeadingDeg        float64
	LastSector        int
	KeyboardConnected bool
	GamepadConnected  bool
	Context           int
}

func WrapDeg(deg float64) float64 {
	r := math.Mod(deg, 360.0)
	if r < 0 {
		r += 360.0
	}
	return r
}

func SectorFromDeg(deg float64) int {
	return int(math.Floor((WrapDeg(deg)+22.5)/45.0)) % 8
}

func NewController(initialHeadingDeg float64) *Controller {
	h := WrapDeg(initialHeadingDeg)
	return &Controller{HeadingDeg: h, LastSector: SectorFromDeg(h), Context: CtxGameplay}
}

func (c *Controller) TouchDeckVisible() bool {
	return !c.KeyboardConnected && !c.GamepadConnected
}

func (c *Controller) StepSmoothRotation(rotLeft, rotRight bool, dtSec float64) (float64, bool, int) {
	if c.Context != CtxGameplay {
		return c.HeadingDeg, false, c.LastSector
	}
	dir := 0.0
	if rotLeft {
		dir -= 1.0
	}
	if rotRight {
		dir += 1.0
	}
	if dir != 0.0 {
		c.HeadingDeg = WrapDeg(c.HeadingDeg + dir*SmoothRotDegPerSec*dtSec)
	}
	sec := SectorFromDeg(c.HeadingDeg)
	changed := sec != c.LastSector
	c.LastSector = sec
	return c.HeadingDeg, changed, sec
}

func ApplyRadialDeadzone(rawX, rawY, deadzone float64) (float64, float64) {
	dz := deadzone
	if dz <= 0 || dz >= 0.95 {
		dz = 0.15
	}
	mag := math.Hypot(rawX, rawY)
	if mag <= dz {
		return 0, 0
	}
	clamped := math.Min(1.0, mag)
	scaled := (clamped - dz) / (1.0 - dz)
	return (rawX / mag) * scaled, (rawY / mag) * scaled
}

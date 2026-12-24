// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Cedella Emulated Joystick Runtime (Go)

package keyboardkernel

import "math"

const (
	SmoothRotDegPerSec  = 180.0
	DiscreteSnapDeg     = 45.0
	SectorHysteresisDeg = 4.0

	Numpad1    uint32 = 1 << 0
	Numpad2    uint32 = 1 << 1
	Numpad3    uint32 = 1 << 2
	Numpad4    uint32 = 1 << 3
	Numpad6    uint32 = 1 << 4
	Numpad7    uint32 = 1 << 5
	Numpad8    uint32 = 1 << 6
	Numpad9    uint32 = 1 << 7
	ArrowUp    uint32 = 1 << 8
	ArrowDown  uint32 = 1 << 9
	ArrowLeft  uint32 = 1 << 10
	ArrowRight uint32 = 1 << 11
	KeyW       uint32 = 1 << 12
	KeyA       uint32 = 1 << 13
	KeyS       uint32 = 1 << 14
	KeyD       uint32 = 1 << 15
)

type CompassSector uint8

const (
	CompassNorth CompassSector = iota
	CompassNortheast
	CompassEast
	CompassSoutheast
	CompassSouth
	CompassSouthwest
	CompassWest
	CompassNorthwest
)

type UiNavIntent uint8

const (
	UiNavNone UiNavIntent = iota
	UiNavUp
	UiNavDown
	UiNavLeft
	UiNavRight
)

type CedellaStepOutput struct {
	HeadingDeg            float64
	WorldDeltaX           float64
	WorldDeltaY           float64
	ContinuousNonSnapping bool
	AnnounceHeading       bool
	AnnouncedSector       CompassSector
	UiNav                 UiNavIntent
	GaitTier              uint8
}

type CedellaJoystick struct {
	headingDeg    float64
	lastAnnounced CompassSector
	prevMask      uint32
	gaitTier      uint8
	uiMode        bool
}

func WrapAngleDeg(deg float64) float64 {
	w := math.Mod(deg, 360.0)
	if w < 0 {
		w += 360.0
	}
	if w >= 360.0 {
		return 0.0
	}
	return w
}

func SectorFromDeg(deg float64) CompassSector {
	norm := WrapAngleDeg(deg)
	idx := int(math.Floor((norm+22.5)/45.0)) % 8
	return CompassSector(idx)
}

func NewCedellaJoystick(initialHeadingDeg float64) *CedellaJoystick {
	h := WrapAngleDeg(initialHeadingDeg)
	return &CedellaJoystick{
		headingDeg:    h,
		lastAnnounced: SectorFromDeg(h),
		gaitTier:      2,
	}
}

func (c *CedellaJoystick) SetUiMode(active bool) {
	c.uiMode = active
}

func (c *CedellaJoystick) AdjustGait(delta int) {
	next := int(c.gaitTier) + delta
	if next < 0 {
		next = 0
	} else if next > 5 {
		next = 5
	}
	c.gaitTier = uint8(next)
}

func (c *CedellaJoystick) Step(keyMask uint32, dtSec, baseSpeedFps float64) CedellaStepOutput {
	rising := keyMask & (^c.prevMask)

	if c.uiMode {
		nav := UiNavNone
		switch {
		case (rising & ArrowUp) != 0:
			nav = UiNavUp
		case (rising & ArrowDown) != 0:
			nav = UiNavDown
		case (rising & ArrowLeft) != 0:
			nav = UiNavLeft
		case (rising & ArrowRight) != 0:
			nav = UiNavRight
		}
		c.prevMask = keyMask
		return CedellaStepOutput{
			HeadingDeg:      c.headingDeg,
			AnnouncedSector: c.lastAnnounced,
			UiNav:           nav,
			GaitTier:        c.gaitTier,
		}
	}

	dt := math.Max(0.0, math.Min(0.25, dtSec))
	speed := math.Max(0.0, baseSpeedFps)
	nonSnapping := false
	announce := false

	smoothLeft := (keyMask & Numpad4) != 0
	smoothRight := (keyMask & Numpad6) != 0
	if smoothLeft != smoothRight {
		dir := -1.0
		if smoothRight {
			dir = 1.0
		}
		c.headingDeg = WrapAngleDeg(c.headingDeg + dir*SmoothRotDegPerSec*dt)
		nonSnapping = true

		cand := SectorFromDeg(c.headingDeg)
		if cand != c.lastAnnounced {
			center := float64(cand) * 45.0
			diff := math.Abs(math.Mod(c.headingDeg-center+540.0, 360.0) - 180.0)
			if diff <= (22.5 - SectorHysteresisDeg) {
				c.lastAnnounced = cand
				announce = true
			}
		}
	}

	snapLeft := (rising & ArrowLeft) != 0
	snapRight := (rising & ArrowRight) != 0
	if snapLeft != snapRight {
		step := -DiscreteSnapDeg
		if snapRight {
			step = DiscreteSnapDeg
		}
		snapped := math.Round((c.headingDeg+step)/DiscreteSnapDeg) * DiscreteSnapDeg
		c.headingDeg = WrapAngleDeg(snapped)
		c.lastAnnounced = SectorFromDeg(c.headingDeg)
		announce = true
	}

	var localFwd, localRight float64
	cedellaMove := false
	if (keyMask & Numpad8) != 0 {
		localFwd += 1.0
		cedellaMove = true
	}
	if (keyMask & Numpad2) != 0 {
		localFwd -= 1.0
		cedellaMove = true
	}
	if (keyMask & Numpad7) != 0 {
		localFwd += 1.0
		localRight -= 1.0
		cedellaMove = true
	}
	if (keyMask & Numpad9) != 0 {
		localFwd += 1.0
		localRight += 1.0
		cedellaMove = true
	}
	if (keyMask & Numpad1) != 0 {
		localFwd -= 1.0
		localRight -= 1.0
		cedellaMove = true
	}
	if (keyMask & Numpad3) != 0 {
		localFwd -= 1.0
		localRight += 1.0
		cedellaMove = true
	}

	if !cedellaMove {
		if (keyMask & (ArrowUp | KeyW)) != 0 {
			localFwd += 1.0
		}
		if (keyMask & (ArrowDown | KeyS)) != 0 {
			localFwd -= 1.0
		}
		if (keyMask & KeyD) != 0 {
			localRight += 1.0
		}
		if (keyMask & KeyA) != 0 {
			localRight -= 1.0
		}
	} else {
		nonSnapping = true
	}

	var dx, dy float64
	mag := math.Hypot(localFwd, localRight)
	if mag > 1e-6 {
		nf := localFwd / mag
		nr := localRight / mag
		rad := c.headingDeg * (math.Pi / 180.0)
		dist := speed * dt
		dx = (nf*math.Sin(rad) + nr*math.Cos(rad)) * dist
		dy = (nf*-math.Cos(rad) + nr*math.Sin(rad)) * dist
	}

	c.prevMask = keyMask
	return CedellaStepOutput{
		HeadingDeg:            c.headingDeg,
		WorldDeltaX:           dx,
		WorldDeltaY:           dy,
		ContinuousNonSnapping: nonSnapping,
		AnnounceHeading:       announce,
		AnnouncedSector:       c.lastAnnounced,
		UiNav:                 UiNavNone,
		GaitTier:              c.gaitTier,
	}
}

// SPDX-License-Identifier: GPL-3.0-or-later
package cedellajoystick

import "math"

const (
	RotDegPerSec = 180.0
	OctantDeg    = 45.0
)

type CompassOctant int

const (
	OctantN CompassOctant = iota
	OctantNE
	OctantE
	OctantSE
	OctantS
	OctantSW
	OctantW
	OctantNW
)

type CedellaState struct {
	PosX                float64
	PosY                float64
	HeadingDeg          float64
	LastAnnouncedOctant CompassOctant
}

func WrapDeg(deg float64) float64 {
	w := math.Mod(deg, 360.0)
	if w < 0 {
		w += 360.0
	}
	return w
}

func OctantOf(deg float64) CompassOctant {
	return CompassOctant(int(math.Floor(WrapDeg(deg+22.5)/OctantDeg)) & 7)
}

func (s *CedellaState) StepNumpad(mask uint8, speedUPS, dtS float64) (octantCrossed bool, bypassedSnap bool) {
	if dtS <= 0 {
		return false, true
	}
	dt := math.Min(0.1, dtS)
	rot := 0.0
	if (mask & (1 << 4)) != 0 {
		rot -= 1.0
	}
	if (mask & (1 << 6)) != 0 {
		rot += 1.0
	}
	s.HeadingDeg = WrapDeg(s.HeadingDeg + rot*RotDegPerSec*dt)
	oct := OctantOf(s.HeadingDeg)
	crossed := oct != s.LastAnnouncedOctant
	s.LastAnnouncedOctant = oct

	fwd, strafe := 0.0, 0.0
	if (mask & (1 << 8)) != 0 {
		fwd += 1.0
	}
	if (mask & (1 << 2)) != 0 {
		fwd -= 1.0
	}
	const d = 0.7071067811865475
	if (mask & (1 << 7)) != 0 {
		fwd += d
		strafe -= d
	}
	if (mask & (1 << 9)) != 0 {
		fwd += d
		strafe += d
	}
	if (mask & (1 << 1)) != 0 {
		fwd -= d
		strafe -= d
	}
	if (mask & (1 << 3)) != 0 {
		fwd -= d
		strafe += d
	}
	if mag := math.Hypot(fwd, strafe); mag > 1.0 {
		fwd /= mag
		strafe /= mag
	}
	rad := s.HeadingDeg * (math.Pi / 180.0)
	s.PosX += (fwd*math.Sin(rad) + strafe*math.Cos(rad)) * speedUPS * dt
	s.PosY += (fwd*math.Cos(rad) - strafe*math.Sin(rad)) * speedUPS * dt
	return crossed, true
}

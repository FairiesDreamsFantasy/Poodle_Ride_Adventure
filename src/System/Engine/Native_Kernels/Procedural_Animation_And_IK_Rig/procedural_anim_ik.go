// SPDX-License-Identifier: GPL-3.0-or-later
// Package procik implements 2-bone analytical limb IK and crafted quadruped poses.
package procik

import "math"

const AnninneTailStanceDeg = 45.0

type TwoBoneResult struct {
	UpperAngleRad, LowerAngleRad float64
	JointX, JointY, EndX, EndY   float64
	Clamped                      bool
}

func SolveTwoBone(rx, ry, tx, ty, l1, l2 float64, bendDir int) TwoBoneResult {
	dx, dy := tx-rx, ty-ry
	raw := math.Hypot(dx, dy)
	minR := math.Abs(l1-l2) + 1e-5
	maxR := (l1 + l2) - 1e-5
	dist := math.Max(minR, math.Min(maxR, raw))
	clamped := math.Abs(dist-raw) > 1e-9

	base := -0.5 * math.Pi
	if raw > 1e-9 {
		base = math.Atan2(dy, dx)
	}
	cosA := math.Max(-1, math.Min(1, (l1*l1+dist*dist-l2*l2)/(2*l1*dist)))
	cosB := math.Max(-1, math.Min(1, (l1*l1+l2*l2-dist*dist)/(2*l1*l2)))
	alpha, beta := math.Acos(cosA), math.Acos(cosB)
	sign := 1.0
	if bendDir < 0 {
		sign = -1.0
	}
	upper := base + sign*alpha
	lower := upper - sign*(math.Pi-beta)
	jx, jy := rx+l1*math.Cos(upper), ry+l1*math.Sin(upper)
	ex, ey := jx+l2*math.Cos(lower), jy+l2*math.Sin(lower)
	return TwoBoneResult{upper, lower, jx, jy, ex, ey, clamped}
}

func TailAngleDeg(poodleID uint32, phase01, excitement01 float64) float64 {
	exc := math.Max(0, math.Min(1, excitement01))
	if poodleID == 2 {
		return AnninneTailStanceDeg + 3.5*exc*math.Sin(2*math.Pi*phase01)
	}
	return 52.0 + (6.0+8.0*exc)*math.Sin(2*math.Pi*phase01)
}

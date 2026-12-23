// SPDX-License-Identifier: GPL-3.0-or-later
// Package acray provides acoustic ray-wall occlusion and dynamic area echo scaling.
package acray

import "math"

const SpeedOfSoundFPS = 1125.328084

type Wall struct {
	X0, Y0, X1, Y1 float64
	Material       uint8
	Absorption     float64
}

func WallStcDB(mat uint8) float64 {
	switch mat {
	case 0:
		return 0.0
	case 1:
		return 9.5
	case 2:
		return 12.0
	case 3:
		return 15.5
	case 4:
		return 24.0
	case 5:
		return 28.0
	default:
		return 12.0
	}
}

func SegmentsIntersect(ax, ay, bx, by, cx, cy, dx, dy float64) bool {
	rx, ry, sx, sy := bx-ax, by-ay, dx-cx, dy-cy
	denom := rx*sy - ry*sx
	if math.Abs(denom) <= 1e-9 {
		return false
	}
	qpx, qpy := cx-ax, cy-ay
	t := (qpx*sy - qpy*sx) / denom
	u := (qpx*ry - qpy*rx) / denom
	return t >= 1e-9 && t <= 1.0-1e-9 && u >= 0.0 && u <= 1.0
}

func NativeEchoDelaysMs(poodleID uint32) (float64, float64) {
	if poodleID == 2 {
		return 120.0, 250.0
	}
	return 150.0, 300.0
}

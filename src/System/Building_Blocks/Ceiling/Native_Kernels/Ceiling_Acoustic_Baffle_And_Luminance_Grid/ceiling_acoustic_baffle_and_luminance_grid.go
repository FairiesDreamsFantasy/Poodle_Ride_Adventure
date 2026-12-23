// SPDX-License-Identifier: GPL-3.0-or-later
package ceilingbafflekernel

import "math"

const (
	ConstOne   = 6.0
	ConstTwo   = 6.0
	ConstThree = 0.85
)

type PraBbClgBafState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(room_area_ft2, baffle_coverage_01, time_sec float64) PraBbClgBafState {
	v1 := (math.Abs(room_area_ft2) + ConstOne) * 0.5 + math.Abs(baffle_coverage_01)*0.25
	v2 := (math.Abs(time_sec) + ConstTwo + ConstThree) * 0.5
	return PraBbClgBafState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(400.0, 0.60, 1.0)
	return s.Valid && s.Val1 > 0
}

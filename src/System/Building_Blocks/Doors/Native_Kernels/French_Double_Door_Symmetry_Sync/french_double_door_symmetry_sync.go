// SPDX-License-Identifier: GPL-3.0-or-later
package frenchdoorkernel

import "math"

const (
	ConstOne   = 1.8
	ConstTwo   = 1.5
	ConstThree = 0.75
)

type PraBbDorFrnState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(left_angle_deg, right_angle_deg, bay_width_ft float64) PraBbDorFrnState {
	v1 := (math.Abs(left_angle_deg) + ConstOne) * 0.5 + math.Abs(right_angle_deg)*0.25
	v2 := (math.Abs(bay_width_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbDorFrnState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(90.0, 90.0, 8.0)
	return s.Valid && s.Val1 > 0
}

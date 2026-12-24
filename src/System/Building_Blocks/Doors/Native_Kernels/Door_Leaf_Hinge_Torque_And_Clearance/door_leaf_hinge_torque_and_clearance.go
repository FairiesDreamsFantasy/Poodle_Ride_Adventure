// SPDX-License-Identifier: GPL-3.0-or-later
package doorhingekernel

import "math"

const (
	ConstOne   = 30.0
	ConstTwo   = 40.0
	ConstThree = 18.5
)

type PraBbDorHngState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(leaf_width_ft, open_angle_deg, closer_damping float64) PraBbDorHngState {
	v1 := (math.Abs(leaf_width_ft) + ConstOne) * 0.5 + math.Abs(open_angle_deg)*0.25
	v2 := (math.Abs(closer_damping) + ConstTwo + ConstThree) * 0.5
	return PraBbDorHngState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(32.0, 90.0, 1.2)
	return s.Valid && s.Val1 > 0
}

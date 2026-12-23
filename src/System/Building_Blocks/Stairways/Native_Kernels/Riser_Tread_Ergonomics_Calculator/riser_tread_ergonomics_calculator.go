// SPDX-License-Identifier: GPL-3.0-or-later
package stairwayergonomics

import "math"

const (
	ConstOne   = 24.0
	ConstTwo   = 25.5
	ConstThree = 38.0
)

type PraBbStrState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(riser_in, tread_in, stair_width_ft float64) PraBbStrState {
	v1 := (math.Abs(riser_in) + ConstOne) * 0.5 + math.Abs(tread_in)*0.25
	v2 := (math.Abs(stair_width_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbStrState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(7.0, 11.0, 6.0)
	return s.Valid && s.Val1 > 0
}

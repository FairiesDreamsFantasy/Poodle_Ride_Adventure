// SPDX-License-Identifier: GPL-3.0-or-later
package lobbyelevator

import "math"

const (
	ConstOne   = 12.0
	ConstTwo   = 3.0
	ConstThree = 110.0
)

type PraBbElvState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(target_floor, current_y_ft, door_gap_px float64) PraBbElvState {
	v1 := (math.Abs(target_floor) + ConstOne) * 0.5 + math.Abs(current_y_ft)*0.25
	v2 := (math.Abs(door_gap_px) + ConstTwo + ConstThree) * 0.5
	return PraBbElvState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(2.0, 0.0, 0.0)
	return s.Valid && s.Val1 > 0
}

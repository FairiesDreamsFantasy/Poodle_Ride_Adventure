// SPDX-License-Identifier: GPL-3.0-or-later
package tearoomexclusionkernel

import "math"

const (
	ConstOne   = 200.0
	ConstTwo   = 24.0
	ConstThree = 30.0
)

type PraBbObsTeaState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(table_y_ft, table_radius_ft, door_width_ft float64) PraBbObsTeaState {
	v1 := (math.Abs(table_y_ft) + ConstOne) * 0.5 + math.Abs(table_radius_ft)*0.25
	v2 := (math.Abs(door_width_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbObsTeaState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(160.0, 8.0, 35.0)
	return s.Valid && s.Val1 > 0
}

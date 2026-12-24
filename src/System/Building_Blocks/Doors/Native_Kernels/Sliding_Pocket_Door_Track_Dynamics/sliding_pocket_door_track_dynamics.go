// SPDX-License-Identifier: GPL-3.0-or-later
package slidingdoorkernel

import "math"

const (
	ConstOne   = 0.025
	ConstTwo   = 4.5
	ConstThree = 9.80665
)

type PraBbDorSldState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(door_mass_kg, drive_force_n, track_pos_01 float64) PraBbDorSldState {
	v1 := (math.Abs(door_mass_kg) + ConstOne) * 0.5 + math.Abs(drive_force_n)*0.25
	v2 := (math.Abs(track_pos_01) + ConstTwo + ConstThree) * 0.5
	return PraBbDorSldState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(40.0, 35.0, 0.5)
	return s.Valid && s.Val1 > 0
}

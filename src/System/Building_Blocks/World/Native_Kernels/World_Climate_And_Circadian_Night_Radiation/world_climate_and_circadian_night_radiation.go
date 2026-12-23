// SPDX-License-Identifier: GPL-3.0-or-later
package worldclimatekernel

import "math"

const (
	ConstOne   = 1361.0
	ConstTwo   = 16.0
	ConstThree = 3.0
)

type PraBbWldClmState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(hour_0_24, cloud_cover_01, air_mass float64) PraBbWldClmState {
	v1 := (math.Abs(hour_0_24) + ConstOne) * 0.5 + math.Abs(cloud_cover_01)*0.25
	v2 := (math.Abs(air_mass) + ConstTwo + ConstThree) * 0.5
	return PraBbWldClmState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(20.0, 0.2, 1.5)
	return s.Valid && s.Val1 > 0
}

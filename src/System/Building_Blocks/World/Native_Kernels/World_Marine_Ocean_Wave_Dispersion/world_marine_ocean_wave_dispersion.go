// SPDX-License-Identifier: GPL-3.0-or-later
package worldmarinekernel

import "math"

const (
	ConstOne   = 1025.0
	ConstTwo   = 9.80665
	ConstThree = 101.325
)

type PraBbWldOcnState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(wavelength_m, water_depth_m, wave_height_m float64) PraBbWldOcnState {
	v1 := (math.Abs(wavelength_m) + ConstOne) * 0.5 + math.Abs(water_depth_m)*0.25
	v2 := (math.Abs(wave_height_m) + ConstTwo + ConstThree) * 0.5
	return PraBbWldOcnState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(20.0, 15.0, 1.2)
	return s.Valid && s.Val1 > 0
}

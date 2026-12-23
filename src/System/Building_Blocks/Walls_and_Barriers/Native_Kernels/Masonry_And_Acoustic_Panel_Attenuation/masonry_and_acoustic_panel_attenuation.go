// SPDX-License-Identifier: GPL-3.0-or-later
package wallacousticattenuation

import "math"

const (
	ConstOne   = 14.5
	ConstTwo   = 47.2
	ConstThree = 6.5
)

type PraBbWalState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(surface_mass_kg_m2, freq_hz, foam_depth_ft float64) PraBbWalState {
	v1 := (math.Abs(surface_mass_kg_m2) + ConstOne) * 0.5 + math.Abs(freq_hz)*0.25
	v2 := (math.Abs(foam_depth_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbWalState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(45.0, 1000.0, 0.3)
	return s.Valid && s.Val1 > 0
}

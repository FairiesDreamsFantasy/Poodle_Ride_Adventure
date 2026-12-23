// SPDX-License-Identifier: GPL-3.0-or-later
package worldskykernel

import "math"

const (
	ConstOne   = 8500.0
	ConstTwo   = 450.0
	ConstThree = 650.0
)

type PraBbWldSkyState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(altitude_m, wavelength_nm, sun_elev_deg float64) PraBbWldSkyState {
	v1 := (math.Abs(altitude_m) + ConstOne) * 0.5 + math.Abs(wavelength_nm)*0.25
	v2 := (math.Abs(sun_elev_deg) + ConstTwo + ConstThree) * 0.5
	return PraBbWldSkyState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(100.0, 450.0, 42.0)
	return s.Valid && s.Val1 > 0
}

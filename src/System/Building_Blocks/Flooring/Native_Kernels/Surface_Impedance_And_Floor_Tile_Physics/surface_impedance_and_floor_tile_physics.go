// SPDX-License-Identifier: GPL-3.0-or-later
package flooringimpedance

import "math"

const (
	ConstOne   = 1.48e6
	ConstTwo   = 0.42
	ConstThree = 0.55
)

type PraBbFlrState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(density_kg_m3, wavespeed_mps, surface_mu float64) PraBbFlrState {
	v1 := (math.Abs(density_kg_m3) + ConstOne) * 0.5 + math.Abs(wavespeed_mps)*0.25
	v2 := (math.Abs(surface_mu) + ConstTwo + ConstThree) * 0.5
	return PraBbFlrState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(2400.0, 5100.0, 0.60)
	return s.Valid && s.Val1 > 0
}

// SPDX-License-Identifier: GPL-3.0-or-later
package worldcanopykernel

import "math"

const (
	ConstOne   = 0.58
	ConstTwo   = 0.82
	ConstThree = 0.24
)

type PraBbWldCanState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(leaf_area_idx, incident_par, soil_moisture_01 float64) PraBbWldCanState {
	v1 := (math.Abs(leaf_area_idx) + ConstOne) * 0.5 + math.Abs(incident_par)*0.25
	v2 := (math.Abs(soil_moisture_01) + ConstTwo + ConstThree) * 0.5
	return PraBbWldCanState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(3.0, 800.0, 0.55)
	return s.Valid && s.Val1 > 0
}

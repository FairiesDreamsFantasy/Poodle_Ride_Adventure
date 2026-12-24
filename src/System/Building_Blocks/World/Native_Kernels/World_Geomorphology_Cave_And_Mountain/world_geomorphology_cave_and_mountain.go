// SPDX-License-Identifier: GPL-3.0-or-later
package worldgeomorphkernel

import "math"

const (
	ConstOne   = 34.0
	ConstTwo   = 5.670374e-8
	ConstThree = 0.18
)

type PraBbWldGeoState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(slope_deg, cavern_vol_m3, cavern_surf_m2 float64) PraBbWldGeoState {
	v1 := (math.Abs(slope_deg) + ConstOne) * 0.5 + math.Abs(cavern_vol_m3)*0.25
	v2 := (math.Abs(cavern_surf_m2) + ConstTwo + ConstThree) * 0.5
	return PraBbWldGeoState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(22.0, 1800.0, 900.0)
	return s.Valid && s.Val1 > 0
}

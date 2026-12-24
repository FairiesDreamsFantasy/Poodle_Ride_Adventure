// SPDX-License-Identifier: GPL-3.0-or-later
package worldhydrologykernel

import "math"

const (
	ConstOne   = 0.035
	ConstTwo   = 9.80665
	ConstThree = 12.0
)

type PraBbWldHydState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(hyd_radius_m, channel_slope, channel_area_m2 float64) PraBbWldHydState {
	v1 := (math.Abs(hyd_radius_m) + ConstOne) * 0.5 + math.Abs(channel_slope)*0.25
	v2 := (math.Abs(channel_area_m2) + ConstTwo + ConstThree) * 0.5
	return PraBbWldHydState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(1.2, 0.001, 24.0)
	return s.Valid && s.Val1 > 0
}

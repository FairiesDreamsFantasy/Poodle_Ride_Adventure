// SPDX-License-Identifier: GPL-3.0-or-later
package worldweatherkernel

import "math"

const (
	ConstOne   = 3.912
	ConstTwo   = 0.45
	ConstThree = 1.225
)

type PraBbWldWthState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(drop_diam_mm, extinction_km_inv, wind_mph float64) PraBbWldWthState {
	v1 := (math.Abs(drop_diam_mm) + ConstOne) * 0.5 + math.Abs(extinction_km_inv)*0.25
	v2 := (math.Abs(wind_mph) + ConstTwo + ConstThree) * 0.5
	return PraBbWldWthState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(2.5, 0.5, 12.0)
	return s.Valid && s.Val1 > 0
}

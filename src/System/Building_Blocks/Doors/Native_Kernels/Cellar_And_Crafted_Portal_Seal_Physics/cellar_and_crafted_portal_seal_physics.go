// SPDX-License-Identifier: GPL-3.0-or-later
package cellardoorkernel

import "math"

const (
	ConstOne   = 1320.0
	ConstTwo   = 20.0
	ConstThree = 16.0
)

type PraBbDorCelState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(gasket_comp_01, pressure_diff_pa, latch_engage_01 float64) PraBbDorCelState {
	v1 := (math.Abs(gasket_comp_01) + ConstOne) * 0.5 + math.Abs(pressure_diff_pa)*0.25
	v2 := (math.Abs(latch_engage_01) + ConstTwo + ConstThree) * 0.5
	return PraBbDorCelState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(0.92, 25.0, 1.0)
	return s.Valid && s.Val1 > 0
}

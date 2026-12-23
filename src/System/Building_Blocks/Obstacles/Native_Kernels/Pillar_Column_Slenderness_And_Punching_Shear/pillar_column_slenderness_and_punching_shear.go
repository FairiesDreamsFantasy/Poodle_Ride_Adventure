// SPDX-License-Identifier: GPL-3.0-or-later
package pillarcolumnkernel

import "math"

const (
	ConstOne   = 9.8696044
	ConstTwo   = 1.65
	ConstThree = 12.0
)

type PraBbObsPilState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(col_height_ft, col_radius_ft, axial_load_kn float64) PraBbObsPilState {
	v1 := (math.Abs(col_height_ft) + ConstOne) * 0.5 + math.Abs(col_radius_ft)*0.25
	v2 := (math.Abs(axial_load_kn) + ConstTwo + ConstThree) * 0.5
	return PraBbObsPilState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(12.0, 1.0, 150.0)
	return s.Valid && s.Val1 > 0
}

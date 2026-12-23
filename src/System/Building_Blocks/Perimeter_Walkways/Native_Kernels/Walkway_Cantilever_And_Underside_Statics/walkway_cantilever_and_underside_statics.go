// SPDX-License-Identifier: GPL-3.0-or-later
package perimeterwalkwaystatics

import "math"

const (
	ConstOne   = 3.5
	ConstTwo   = 4.8
	ConstThree = 1.75
)

type PraBbPwkState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(cantilever_ft, slab_thick_ft, rider_load_kg float64) PraBbPwkState {
	v1 := (math.Abs(cantilever_ft) + ConstOne) * 0.5 + math.Abs(slab_thick_ft)*0.25
	v2 := (math.Abs(rider_load_kg) + ConstTwo + ConstThree) * 0.5
	return PraBbPwkState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(6.0, 0.8, 120.0)
	return s.Valid && s.Val1 > 0
}

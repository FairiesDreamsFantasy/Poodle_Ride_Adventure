// SPDX-License-Identifier: GPL-3.0-or-later
package brickcoursebond

import "math"

const (
	ConstOne   = 0.50
	ConstTwo   = 0.20
	ConstThree = 0.50
)

type PraBbBrkState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(wall_span_ft, wall_height_ft, mortar_thickness_ft float64) PraBbBrkState {
	v1 := (math.Abs(wall_span_ft) + ConstOne) * 0.5 + math.Abs(wall_height_ft)*0.25
	v2 := (math.Abs(mortar_thickness_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbBrkState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(20.0, 10.0, 0.025)
	return s.Valid && s.Val1 > 0
}

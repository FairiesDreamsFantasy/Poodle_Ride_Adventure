// SPDX-License-Identifier: GPL-3.0-or-later
package archwaykeystone

import "math"

const (
	ConstOne   = 16.0
	ConstTwo   = 0.62
	ConstThree = 1.50
)

type PraBbArchState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(span_ft, rise_ft, crown_load_kn float64) PraBbArchState {
	v1 := (math.Abs(span_ft) + ConstOne) * 0.5 + math.Abs(rise_ft)*0.25
	v2 := (math.Abs(crown_load_kn) + ConstTwo + ConstThree) * 0.5
	return PraBbArchState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(16.0, 4.0, 32.0)
	return s.Valid && s.Val1 > 0
}

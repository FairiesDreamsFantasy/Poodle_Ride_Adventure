// SPDX-License-Identifier: GPL-3.0-or-later
package doorframejamb

import "math"

const (
	ConstOne   = 20.0
	ConstTwo   = 20.0
	ConstThree = 360.0
)

type PraBbDfrState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(opening_width_ft, header_load_kn, jamb_modulus_gpa float64) PraBbDfrState {
	v1 := (math.Abs(opening_width_ft) + ConstOne) * 0.5 + math.Abs(header_load_kn)*0.25
	v2 := (math.Abs(jamb_modulus_gpa) + ConstTwo + ConstThree) * 0.5
	return PraBbDfrState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(16.0, 12.0, 20.0)
	return s.Valid && s.Val1 > 0
}

// SPDX-License-Identifier: GPL-3.0-or-later
package thermaljointkernel

import "math"

const (
	ConstOne   = 1.1e-5
	ConstTwo   = 0.375
	ConstThree = 40.0
)

type PraBbAsmtState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(span_ft, delta_temp_f, joint_spacing_ft float64) PraBbAsmtState {
	v1 := (math.Abs(span_ft) + ConstOne) * 0.5 + math.Abs(delta_temp_f)*0.25
	v2 := (math.Abs(joint_spacing_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbAsmtState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(40.0, 65.0, 40.0)
	return s.Valid && s.Val1 > 0
}

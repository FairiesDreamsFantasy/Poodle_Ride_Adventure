// SPDX-License-Identifier: GPL-3.0-or-later
package blockassemblyload

import "math"

const (
	ConstOne   = 0.50
	ConstTwo   = 48.0
	ConstThree = 9.80665
)

type PraBbAsmState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(course_count, block_mass_kg, lateral_wind_kn float64) PraBbAsmState {
	v1 := (math.Abs(course_count) + ConstOne) * 0.5 + math.Abs(block_mass_kg)*0.25
	v2 := (math.Abs(lateral_wind_kn) + ConstTwo + ConstThree) * 0.5
	return PraBbAsmState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(12.0, 2.4, 0.02)
	return s.Valid && s.Val1 > 0
}

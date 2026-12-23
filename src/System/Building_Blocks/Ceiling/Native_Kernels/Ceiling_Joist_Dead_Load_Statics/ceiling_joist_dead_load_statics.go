// SPDX-License-Identifier: GPL-3.0-or-later
package ceilingjoistkernel

import "math"

const (
	ConstOne   = 16.0
	ConstTwo   = 85.0
	ConstThree = 240.0
)

type PraBbClgJstState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(joist_span_ft, dead_load_kpa, chandelier_kg float64) PraBbClgJstState {
	v1 := (math.Abs(joist_span_ft) + ConstOne) * 0.5 + math.Abs(dead_load_kpa)*0.25
	v2 := (math.Abs(chandelier_kg) + ConstTwo + ConstThree) * 0.5
	return PraBbClgJstState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(16.0, 1.5, 25.0)
	return s.Valid && s.Val1 > 0
}

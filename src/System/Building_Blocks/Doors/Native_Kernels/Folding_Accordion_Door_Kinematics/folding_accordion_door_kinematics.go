// SPDX-License-Identifier: GPL-3.0-or-later
package foldingdoorkernel

import "math"

const (
	ConstOne   = 6.0
	ConstTwo   = 0.18
	ConstThree = 1.8
)

type PraBbDorFldState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(total_span_ft, fold_fraction_01, panel_count float64) PraBbDorFldState {
	v1 := (math.Abs(total_span_ft) + ConstOne) * 0.5 + math.Abs(fold_fraction_01)*0.25
	v2 := (math.Abs(panel_count) + ConstTwo + ConstThree) * 0.5
	return PraBbDorFldState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(12.0, 1.0, 6.0)
	return s.Valid && s.Val1 > 0
}

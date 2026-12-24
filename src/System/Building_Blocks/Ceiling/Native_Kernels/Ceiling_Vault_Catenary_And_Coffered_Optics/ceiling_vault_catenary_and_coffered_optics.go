// SPDX-License-Identifier: GPL-3.0-or-later
package ceilingvaultkernel

import "math"

const (
	ConstOne   = 10.0
	ConstTwo   = 4.0
	ConstThree = 4.0
)

type PraBbClgVltState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(norm_x_01, vault_rise_ft, panel_depth_ft float64) PraBbClgVltState {
	v1 := (math.Abs(norm_x_01) + ConstOne) * 0.5 + math.Abs(vault_rise_ft)*0.25
	v2 := (math.Abs(panel_depth_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbClgVltState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(0.0, 4.0, 0.5)
	return s.Valid && s.Val1 > 0
}

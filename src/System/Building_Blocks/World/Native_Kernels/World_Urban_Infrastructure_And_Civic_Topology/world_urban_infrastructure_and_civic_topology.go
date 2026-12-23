// SPDX-License-Identifier: GPL-3.0-or-later
package worldurbankernel

import "math"

const (
	ConstOne   = 8.0
	ConstTwo   = 24.0
	ConstThree = 400.0
)

type PraBbWldUrbState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(block_width_ft, sidewalk_w_ft, pedestrian_count float64) PraBbWldUrbState {
	v1 := (math.Abs(block_width_ft) + ConstOne) * 0.5 + math.Abs(sidewalk_w_ft)*0.25
	v2 := (math.Abs(pedestrian_count) + ConstTwo + ConstThree) * 0.5
	return PraBbWldUrbState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(400.0, 10.0, 80.0)
	return s.Valid && s.Val1 > 0
}

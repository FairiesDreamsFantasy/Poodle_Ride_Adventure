// SPDX-License-Identifier: GPL-3.0-or-later
package blocksregistrykernel

import "math"

const (
	ConstOne   = 1.0
	ConstTwo   = 10.0
	ConstThree = 4.0
)

type PraBbGenState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(width_ft, height_ft, depth_ft float64) PraBbGenState {
	v1 := (math.Abs(width_ft) + ConstOne) * 0.5 + math.Abs(height_ft)*0.25
	v2 := (math.Abs(depth_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbGenState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(4.0, 8.0, 0.2)
	return s.Valid && s.Val1 > 0
}

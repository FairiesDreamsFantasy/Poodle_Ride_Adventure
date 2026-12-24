// SPDX-License-Identifier: GPL-3.0-or-later
package pyscipybridgekernel

import "math"

const (
	ConstOne   = 1e-9
	ConstTwo   = 1e6
	ConstThree = 1.25
)

type PraBbPybState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(k11, k12, k22 float64) PraBbPybState {
	v1 := (math.Abs(k11) + ConstOne) * 0.5 + math.Abs(k12)*0.25
	v2 := (math.Abs(k22) + ConstTwo + ConstThree) * 0.5
	return PraBbPybState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(10.0, 2.0, 8.0)
	return s.Valid && s.Val1 > 0
}

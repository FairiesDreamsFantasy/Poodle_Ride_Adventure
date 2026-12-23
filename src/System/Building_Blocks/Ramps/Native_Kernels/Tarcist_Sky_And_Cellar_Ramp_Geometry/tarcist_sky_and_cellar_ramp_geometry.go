// SPDX-License-Identifier: GPL-3.0-or-later
package tarcistrampgeometry

import "math"

const (
	ConstOne   = 19.5
	ConstTwo   = 60.0
	ConstThree = 50.0
)

type PraBbRmpState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(pos_x_ft, rise_ft, run_ft float64) PraBbRmpState {
	v1 := (math.Abs(pos_x_ft) + ConstOne) * 0.5 + math.Abs(rise_ft)*0.25
	v2 := (math.Abs(run_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbRmpState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(10.0, 12.0, 60.0)
	return s.Valid && s.Val1 > 0
}

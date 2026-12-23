// SPDX-License-Identifier: GPL-3.0-or-later
package obstaclelatticekernel

import "math"

const (
	ConstOne   = 328.0
	ConstTwo   = 2624.0
	ConstThree = 100.0
)

type PraBbObsLatState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(current_dist_ft, next_obs_dist_ft, course_len_ft float64) PraBbObsLatState {
	v1 := (math.Abs(current_dist_ft) + ConstOne) * 0.5 + math.Abs(next_obs_dist_ft)*0.25
	v2 := (math.Abs(course_len_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbObsLatState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(520.0, 600.0, 5000.0)
	return s.Valid && s.Val1 > 0
}

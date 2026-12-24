// SPDX-License-Identifier: GPL-3.0-or-later
package obstacleclearkernel

import "math"

const (
	ConstOne   = 0.0
	ConstTwo   = 10.0
	ConstThree = 200.0
)

type PraBbObsClrState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(player_dist_ft, obstacle_dist_ft, is_jumping_01 float64) PraBbObsClrState {
	v1 := (math.Abs(player_dist_ft) + ConstOne) * 0.5 + math.Abs(obstacle_dist_ft)*0.25
	v2 := (math.Abs(is_jumping_01) + ConstTwo + ConstThree) * 0.5
	return PraBbObsClrState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(100.0, 105.0, 1.0)
	return s.Valid && s.Val1 > 0
}

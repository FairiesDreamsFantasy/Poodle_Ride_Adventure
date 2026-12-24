// SPDX-License-Identifier: GPL-3.0-or-later
package manordoorways

import "math"

const (
	ConstOne   = 1320.0
	ConstTwo   = 16.0
	ConstThree = 30.0
)

type PraBbDwyState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(player_x_ft, player_y_ft, threshold_w_ft float64) PraBbDwyState {
	v1 := (math.Abs(player_x_ft) + ConstOne) * 0.5 + math.Abs(player_y_ft)*0.25
	v2 := (math.Abs(threshold_w_ft) + ConstTwo + ConstThree) * 0.5
	return PraBbDwyState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(10.0, 1320.0, 35.0)
	return s.Valid && s.Val1 > 0
}

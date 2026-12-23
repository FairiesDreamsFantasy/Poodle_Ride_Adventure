// SPDX-License-Identifier: GPL-3.0-or-later
package ceilingplenumkernel

import "math"

const (
	ConstOne   = 4.0
	ConstTwo   = 1.005
	ConstThree = 1.204
)

type PraBbClgPlnState struct {
	Val1  float64
	Val2  float64
	Valid bool
}

func Eval(volume_m3, flow_m3_per_hr, solar_gain_kw float64) PraBbClgPlnState {
	v1 := (math.Abs(volume_m3) + ConstOne) * 0.5 + math.Abs(flow_m3_per_hr)*0.25
	v2 := (math.Abs(solar_gain_kw) + ConstTwo + ConstThree) * 0.5
	return PraBbClgPlnState{
		Val1:  v1,
		Val2:  v2,
		Valid: !math.IsNaN(v1) && !math.IsNaN(v2) && v1 > 0,
	}
}

func Verify() bool {
	s := Eval(200.0, 1200.0, 1.5)
	return s.Valid && s.Val1 > 0
}

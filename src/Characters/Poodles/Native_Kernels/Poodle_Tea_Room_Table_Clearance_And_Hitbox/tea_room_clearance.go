// SPDX-License-Identifier: GPL-3.0-or-later
package tearoomnav

import "math"

const (
	DoorMinFt      = 30.0
	DoorMaxFt      = 40.0
	CorridorYFt    = 200.0
	CorridorHalfFt = 18.0
)

type TeaDoor int

const (
	DoorNone TeaDoor = iota
	DoorEast
	DoorSouth
)

type TeaTable struct {
	CenterXFt, CenterYFt, HalfWFt, HalfHFt float64
}

type TeaDoorway struct {
	Door                                       TeaDoor
	MinXFt, MaxXFt, MinYFt, MaxYFt, ThresholdFt float64
}

func CircleAabbClearance(px, py, radius float64, t TeaTable) float64 {
	cx := math.Max(t.CenterXFt-t.HalfWFt, math.Min(px, t.CenterXFt+t.HalfWFt))
	cy := math.Max(t.CenterYFt-t.HalfHFt, math.Min(py, t.CenterYFt+t.HalfHFt))
	return math.Hypot(px-cx, py-cy) - math.Max(0.5, radius)
}

func TableRespectsCorridor(t TeaTable, poodleRadiusFt float64) bool {
	return CircleAabbClearance(t.CenterXFt, CorridorYFt, math.Max(1.0, poodleRadiusFt), t) >= CorridorHalfFt*0.5
}

func DoorwayValid(d TeaDoorway) bool {
	return d.Door != DoorNone && d.ThresholdFt >= DoorMinFt && d.ThresholdFt <= DoorMaxFt && d.MaxXFt > d.MinXFt && d.MaxYFt > d.MinYFt
}

func CheckDoorTrigger(px, py, radius float64, east, south TeaDoorway) TeaDoor {
	r := math.Max(0, radius)
	if DoorwayValid(east) && px+r >= east.MinXFt && px-r <= east.MaxXFt && py+r >= east.MinYFt && py-r <= east.MaxYFt {
		return DoorEast
	}
	if DoorwayValid(south) && px+r >= south.MinXFt && px-r <= south.MaxXFt && py+r >= south.MinYFt && py-r <= south.MaxYFt {
		return DoorSouth
	}
	return DoorNone
}

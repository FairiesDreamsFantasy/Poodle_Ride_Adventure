// SPDX-License-Identifier: GPL-3.0-or-later
// Package manormech provides Dishwasher Room hydraulics and Tea Room clearance auditing.
package manormech

import "math"

const (
	TeaRoomDoorMinFt     = 30.0
	TeaRoomDoorMaxFt     = 40.0
	TeaRoomCorridorYFt   = 200.0
	TeaRoomCorridorHalfW = 12.0
)

type DishwasherRoom struct {
	HotWaterValveOn   bool
	SupplyTempF       float64
	SupplyPressurePsi float64
	AmbientTempF      float64
}

func NewDishwasherRoom() *DishwasherRoom {
	return &DishwasherRoom{HotWaterValveOn: true, SupplyTempF: 135.0, SupplyPressurePsi: 55.0, AmbientTempF: 70.0}
}

func (r *DishwasherRoom) ValveLabel() string {
	if r.HotWaterValveOn {
		return "ON"
	}
	return "OFF"
}

func (r *DishwasherRoom) SolveBay(pipeLenFt, insulationIn float64, activeBays int) (psi, flow, temp float64) {
	if !r.HotWaterValveOn || activeBays <= 0 {
		return 0, 0, r.AmbientTempF
	}
	load := 1.0
	if activeBays > 1 {
		load = 1.0 / (1.0 + 0.08*float64(activeBays-1))
	}
	psi = math.Max(5.0, r.SupplyPressurePsi*load-0.14*pipeLenFt)
	flow = 1.65 * math.Sqrt(psi/55.0)
	insul := 1.0 / (1.0 + 2.4*math.Max(0.1, insulationIn))
	decay := 0.0085 * insul / math.Max(0.25, flow)
	temp = r.AmbientTempF + (r.SupplyTempF-r.AmbientTempF)*math.Exp(-decay*pipeLenFt)
	return
}

func AuditTeaRoom(eastDoorFt, southDoorFt float64, tableYs, tableRadii []float64) (bool, int) {
	eastOk := eastDoorFt >= TeaRoomDoorMinFt && eastDoorFt <= TeaRoomDoorMaxFt
	southOk := southDoorFt >= TeaRoomDoorMinFt && southDoorFt <= TeaRoomDoorMaxFt
	conflicts := 0
	for i := 0; i < len(tableYs) && i < len(tableRadii); i++ {
		if math.Abs(tableYs[i]-TeaRoomCorridorYFt) < tableRadii[i]+TeaRoomCorridorHalfW {
			conflicts++
		}
	}
	return eastOk && southOk && conflicts == 0, conflicts
}

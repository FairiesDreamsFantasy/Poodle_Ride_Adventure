// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Building Blocks & Flooring Classifier AI (Go)

package flooringai

import "math"

const (
	TeaRoomDoorMinFt float64 = 30.0
	TeaRoomDoorMaxFt float64 = 40.0
	TeaRoomPathY     float64 = 200.0
	TeaRoomPathHalfW float64 = 14.0
)

type FloorMaterial uint8

const (
	MatUnknown FloorMaterial = iota
	MatHardwoodOak
	MatMarblePolished
	MatCeramicTile
	MatPlushCarpet
	MatWovenRug
	MatElevatorSteel
	MatGlassSkyRamp
	MatLinoleum
	MatShortGrass
	MatPackedDirt
	MatGravel
	MatSand
	MatCobblestone
	MatWoodPorch
	MatBridgePlank
	MatSnow
	MatIce
)

type BiomeKind uint8

const (
	BiomeManorIndoor BiomeKind = iota
	BiomeBotanical
	BiomeCoastal
	BiomeHighlandStone
	BiomeAlpineWinter
	BiomeForestTrail
)

type FloorZone struct {
	ZoneID        uint32
	MinX, MinY    float64
	MaxX, MaxY    float64
	LayerPriority int32
	Material      FloorMaterial
	IsOutdoor     bool
}

type TeaRoomTable struct {
	CenterX, CenterY     float64
	HalfWidth, HalfDepth float64
}

type DishwasherRoomSpec struct {
	UnitCount               uint32
	InsulatedPipesConnected uint32
	RedValvePresent         bool
	ValveIsOn               bool
}

type FlooringClassifier struct {
	zones []FloorZone
}

func (c *FlooringClassifier) AddZone(z FloorZone) bool {
	if z.MaxX < z.MinX || z.MaxY < z.MinY {
		return false
	}
	c.zones = append(c.zones, z)
	return true
}

func (c *FlooringClassifier) Classify(x, y float64) (FloorMaterial, bool) {
	found := false
	var best FloorZone
	for _, z := range c.zones {
		if x >= z.MinX && x <= z.MaxX && y >= z.MinY && y <= z.MaxY {
			if !found || z.LayerPriority >= best.LayerPriority {
				found = true
				best = z
			}
		}
	}
	if !found {
		return MatUnknown, false
	}
	return best.Material, best.IsOutdoor
}

func AuditTeaRoomDoor(doorWidthFt float64) bool {
	return doorWidthFt >= TeaRoomDoorMinFt && doorWidthFt <= TeaRoomDoorMaxFt
}

func AuditTeaRoomTables(tables []TeaRoomTable) bool {
	pMin := TeaRoomPathY - TeaRoomPathHalfW
	pMax := TeaRoomPathY + TeaRoomPathHalfW
	for _, t := range tables {
		tMin := t.CenterY - math.Abs(t.HalfDepth)
		tMax := t.CenterY + math.Abs(t.HalfDepth)
		if tMax > pMin && tMin < pMax {
			return false
		}
	}
	return true
}

func AuditDishwasherRoom(spec DishwasherRoomSpec) bool {
	return spec.UnitCount > 0 && spec.InsulatedPipesConnected >= spec.UnitCount && spec.RedValvePresent && spec.ValveIsOn
}

func InferBiomeMaterial(biome BiomeKind, elevationFt, moisture01 float64, onBridge bool) FloorMaterial {
	if onBridge {
		return MatBridgePlank
	}
	switch biome {
	case BiomeManorIndoor:
		if elevationFt >= 12.0 {
			return MatMarblePolished
		}
		return MatHardwoodOak
	case BiomeBotanical:
		if moisture01 > 0.65 {
			return MatPackedDirt
		}
		return MatShortGrass
	case BiomeCoastal:
		if elevationFt < 6.0 {
			return MatSand
		}
		return MatCobblestone
	case BiomeHighlandStone:
		if elevationFt > 30.0 {
			return MatCobblestone
		}
		return MatGravel
	case BiomeAlpineWinter:
		if moisture01 > 0.72 {
			return MatIce
		}
		return MatSnow
	case BiomeForestTrail:
		if moisture01 > 0.55 {
			return MatPackedDirt
		}
		return MatGravel
	default:
		return MatUnknown
	}
}

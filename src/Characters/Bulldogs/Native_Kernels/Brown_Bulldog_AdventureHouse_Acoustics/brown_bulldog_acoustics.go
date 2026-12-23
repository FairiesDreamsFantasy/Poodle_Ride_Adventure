// SPDX-License-Identifier: GPL-3.0-or-later
package brownbulldogacoustics

import "math"

const (
	PraBldHeightInches          = 15.0
	PraBldTeaRoomCorridorYFt    = 200.0
	PraBldDoorThresholdMinFt    = 30.0
	PraBldDoorThresholdMaxFt    = 40.0
)

type PraBldNpcAcousticProfile struct {
	ShoulderHeightFt      float64
	ChestBarkF0Hz         float64
	ThroatFormantHz       float64
	NoseMoistureWet01     float64
	NoseSpecularGlint     float64
	TeaRoomY200PathClear  bool
	SeparateFromPoodleBow bool
}

func EvalNpc(npcYFt float64, excitation01 float64, roomAbsorptionAlpha float64) PraBldNpcAcousticProfile {
	exc := math.Max(0.0, math.Min(1.0, excitation01))
	alpha := math.Max(0.05, math.Min(0.98, roomAbsorptionAlpha))

	return PraBldNpcAcousticProfile{
		ShoulderHeightFt:      PraBldHeightInches / 12.0,
		ChestBarkF0Hz:         320.0 + exc*45.0,
		ThroatFormantHz:       640.0 + exc*90.0,
		NoseMoistureWet01:     0.88,
		NoseSpecularGlint:     0.82 * (1.0 - alpha*0.15),
		TeaRoomY200PathClear:  math.Abs(npcYFt-PraBldTeaRoomCorridorYFt) >= 18.0,
		SeparateFromPoodleBow: true,
	}
}

func VerifyInvariants() bool {
	sample := EvalNpc(150.0, 0.5, 0.25)
	return math.Abs(PraBldHeightInches-15.0) <= 1e-9 &&
		sample.SeparateFromPoodleBow &&
		sample.TeaRoomY200PathClear &&
		sample.NoseMoistureWet01 >= 0.8
}

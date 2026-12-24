// SPDX-License-Identifier: GPL-3.0-or-later
package rhythmclock

import "math"

const (
	GallopAMS         = 400.0
	GallopAAMS        = 300.0
	NyhabinghiSlowMS  = 820.0
	NyhabinghiVSlowMS = 1180.0
)

type GaitCadence int

const (
	CadenceStopped GaitCadence = iota
	CadenceNyhabinghiVSlow
	CadenceNyhabinghiSlow
	CadenceGallopA400ms
	CadenceGallopAA300ms
)

type RhythmTick struct {
	PulseFired  bool
	BeatOrdinal uint32
	UnitIndex16 uint32
	AccentGain  float64
	PeriodMS    float64
}

type RhythmClock struct {
	Phase01         float64
	UnitIndex16     uint32
	CycleCount      uint64
	Cadence         GaitCadence
	IsCraftedPoodle bool
}

func PeriodMS(c GaitCadence) float64 {
	switch c {
	case CadenceNyhabinghiVSlow:
		return NyhabinghiVSlowMS
	case CadenceNyhabinghiSlow:
		return NyhabinghiSlowMS
	case CadenceGallopAA300ms:
		return GallopAAMS
	case CadenceGallopA400ms:
		return GallopAMS
	default:
		return 0
	}
}

func (c *RhythmClock) Advance(dtMS float64) RhythmTick {
	if !c.IsCraftedPoodle || dtMS <= 0 {
		return RhythmTick{}
	}
	period := PeriodMS(c.Cadence)
	if period <= 0 {
		return RhythmTick{}
	}
	prevUnit := uint32(math.Floor(c.Phase01*16.0)) & 15
	next := c.Phase01 + math.Min(period*0.45, dtMS)/period
	if next >= 1.0 {
		c.CycleCount++
		next -= math.Floor(next)
	}
	c.Phase01 = next
	nextUnit := uint32(math.Floor(next*16.0)) & 15
	c.UnitIndex16 = nextUnit
	if nextUnit != prevUnit {
		if c.Cadence == CadenceGallopA400ms || c.Cadence == CadenceGallopAA300ms {
			if nextUnit == 0 {
				return RhythmTick{true, 1, nextUnit, 1.00, period}
			}
			if nextUnit == 4 {
				return RhythmTick{true, 2, nextUnit, 0.84, period}
			}
			if nextUnit == 9 {
				return RhythmTick{true, 3, nextUnit, 0.92, period}
			}
		} else {
			if nextUnit == 0 {
				return RhythmTick{true, 1, nextUnit, 1.00, period}
			}
			if nextUnit == 3 {
				return RhythmTick{true, 2, nextUnit, 0.72, period}
			}
			if nextUnit == 8 || nextUnit == 12 {
				return RhythmTick{true, 3, nextUnit, 0.80, period}
			}
		}
	}
	return RhythmTick{UnitIndex16: nextUnit, PeriodMS: period}
}

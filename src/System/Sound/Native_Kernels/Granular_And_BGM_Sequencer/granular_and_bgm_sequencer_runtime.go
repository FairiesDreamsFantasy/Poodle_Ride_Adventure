// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Granular Texture & Musical BGM Sequencer Runtime (Go)

package granularandbgmsequencer

import "math"

const BgmPPQN = 960

type MusicScale uint32

const (
	ScaleMajor MusicScale = iota
	ScaleNaturalMinor
	ScaleDorian
	ScaleMixolydian
	ScalePentatonicMajor
	ScaleLydian
)

var scaleMasks = [6]uint16{0x0AB5, 0x05AD, 0x06AD, 0x06B5, 0x0295, 0x0AD5}

type BgmTransport struct {
	SampleRateHz   float64
	BPM            float64
	TargetBPM      float64
	SlewBPMPerSec  float64
	BeatsPerBar    uint32
	tickAccum      float64
	TotalTicks     uint64
	CurrentBar     uint32
	CurrentBeat    uint32
	CurrentStep16  uint32
}

func NewBgmTransport(sampleRateHz, bpm float64, beatsPerBar uint32) BgmTransport {
	fs := math.Max(8000.0, math.Min(192000.0, sampleRateHz))
	b := math.Max(30.0, math.Min(300.0, bpm))
	if beatsPerBar < 1 || beatsPerBar > 16 {
		beatsPerBar = 4
	}
	return BgmTransport{
		SampleRateHz:  fs,
		BPM:           b,
		TargetBPM:     b,
		SlewBPMPerSec: 40.0,
		BeatsPerBar:   beatsPerBar,
	}
}

func (t *BgmTransport) Advance(frames int) uint32 {
	if frames <= 0 {
		return 0
	}
	dt := float64(frames) / t.SampleRateHz
	diff := t.TargetBPM - t.BPM
	maxD := t.SlewBPMPerSec * dt
	if math.Abs(diff) <= maxD {
		t.BPM = t.TargetBPM
	} else if diff > 0 {
		t.BPM += maxD
	} else {
		t.BPM -= maxD
	}
	t.tickAccum += (t.BPM / 60.0) * float64(BgmPPQN) * dt
	elapsed := uint32(math.Floor(t.tickAccum))
	t.tickAccum -= float64(elapsed)
	t.TotalTicks += uint64(elapsed)

	ticksPerBar := uint64(BgmPPQN) * uint64(t.BeatsPerBar)
	t.CurrentBar = uint32(t.TotalTicks / ticksPerBar)
	barTicks := t.TotalTicks % ticksPerBar
	t.CurrentBeat = uint32(barTicks / BgmPPQN)
	t.CurrentStep16 = uint32((barTicks / (BgmPPQN / 4)) % uint64(t.BeatsPerBar*4))
	return elapsed
}

func EuclideanRhythm(pulses, steps, rotation int) []bool {
	if steps < 1 {
		steps = 1
	} else if steps > 32 {
		steps = 32
	}
	if pulses < 0 {
		pulses = 0
	} else if pulses > steps {
		pulses = steps
	}
	raw := make([]bool, steps)
	bucket := 0
	for i := 0; i < steps; i++ {
		bucket += pulses
		if bucket >= steps {
			bucket -= steps
			raw[i] = true
		}
	}
	out := make([]bool, steps)
	r := ((rotation % steps) + steps) % steps
	for i := 0; i < steps; i++ {
		out[(i+r)%steps] = raw[i]
	}
	return out
}

func QuantizeToScale(midiNote, rootPC int, scale MusicScale) int {
	if midiNote < 0 {
		midiNote = 0
	} else if midiNote > 127 {
		midiNote = 127
	}
	root := ((rootPC % 12) + 12) % 12
	mask := scaleMasks[int(scale)%len(scaleMasks)]
	for d := 0; d <= 6; d++ {
		if midiNote+d <= 127 {
			pc := (((midiNote + d - root) % 12) + 12) % 12
			if (mask & (1 << pc)) != 0 {
				return midiNote + d
			}
		}
		if d > 0 && midiNote-d >= 0 {
			pc := (((midiNote - d - root) % 12) + 12) % 12
			if (mask & (1 << pc)) != 0 {
				return midiNote - d
			}
		}
	}
	return midiNote
}

func SwingDelaySeconds(bpm, swingRatio float64, step16 uint32) float64 {
	if (step16 & 1) == 0 {
		return 0
	}
	b := math.Max(30.0, math.Min(300.0, bpm))
	sw := math.Max(0.50, math.Min(0.72, swingRatio))
	return (sw - 0.50) * (60.0 / (b * 2.0))
}

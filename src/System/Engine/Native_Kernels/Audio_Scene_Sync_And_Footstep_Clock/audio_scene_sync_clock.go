// SPDX-License-Identifier: GPL-3.0-or-later
// Package audiosync implements token-guarded footstep & landing audio scheduling.
package audiosync

import "math"

const (
	AbigayBarkYipGain  = 0.5125
	PettingGainStdA    = 1.040
	PettingGainAbigail = 1.050
)

type Trigger struct {
	SurfaceID      uint32
	Token          uint64
	AudioTimeSec   float64
	Gain           float64
	PitchRatio     float64
	ForelimbShare  float64
	HindlimbShare  float64
}

type Clock struct {
	PoodleID uint32
	Token    uint64
	Paused   bool
}

func NewClock(poodleID uint32) (*Clock, bool) {
	if poodleID == 90 || poodleID == 91 {
		return nil, false
	}
	return &Clock{PoodleID: poodleID, Token: 1}, true
}

func (c *Clock) SetPaused(paused bool) {
	c.Paused = paused
	if paused {
		c.Token++
	}
}

func (c *Clock) BuildLanding(expectedToken uint64, surfaceID uint32, impactVz, nowSec float64) (Trigger, bool) {
	if c.Paused || c.Token != expectedToken {
		return Trigger{}, false
	}
	speed := math.Abs(impactVz)
	gain := math.Max(0.22, math.Min(1.0, speed/18.0))
	pitch := 0.92 + 0.16*math.Min(1.0, speed/22.0)
	return Trigger{surfaceID, expectedToken, nowSec + 0.002, gain, pitch, 0.62, 0.38}, true
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (Go)

package adsai

import "math"

const (
	LevelInterval   uint32  = 8
	SkipUnlockSec   float64 = 30.0
	AutoContinueSec float64 = 120.0
	ReviveZoneID    uint32  = 13
	WcagAaRatio     float64 = 4.5
)

type AdSessionState uint8

const (
	StateIdle AdSessionState = iota
	StateLockedPlay
	StateSkippable
	StateCompleted
)

type AdTriggerKind uint8

const (
	TriggerNone AdTriggerKind = iota
	TriggerInitialRide
	TriggerLevel8Step
	TriggerReviveZone13
)

type Rgb8 struct {
	R, G, B uint8
}

type AdsCadenceController struct {
	State              AdSessionState
	Trigger            AdTriggerKind
	ElapsedSec         float64
	SkipUnlocked       bool
	GameplayAudioMuted bool
	CompletedCount     uint32
	SkippedCount       uint32
	ReviveZ13Uses      uint32
}

func ShouldTriggerLevelBreak(fromLevel, toLevel uint32) bool {
	return fromLevel > 0 && toLevel == fromLevel+1 && (fromLevel%LevelInterval) == 0
}

func (c *AdsCadenceController) CanReviveZone13(zoneID, maxRevives uint32) bool {
	if maxRevives == 0 {
		maxRevives = 1
	}
	return zoneID == ReviveZoneID && c.ReviveZ13Uses < maxRevives
}

func (c *AdsCadenceController) Begin(trigger AdTriggerKind) bool {
	if trigger == TriggerNone {
		return false
	}
	c.State = StateLockedPlay
	c.Trigger = trigger
	c.ElapsedSec = 0.0
	c.SkipUnlocked = false
	c.GameplayAudioMuted = true
	if trigger == TriggerReviveZone13 {
		c.ReviveZ13Uses++
	}
	return true
}

func (c *AdsCadenceController) Tick(dtSec float64) bool {
	if dtSec < 0.0 || (c.State != StateLockedPlay && c.State != StateSkippable) {
		return false
	}
	c.ElapsedSec += dtSec
	if c.ElapsedSec >= SkipUnlockSec {
		c.SkipUnlocked = true
		c.State = StateSkippable
	}
	if c.ElapsedSec >= AutoContinueSec {
		c.State = StateCompleted
		c.GameplayAudioMuted = false
		c.CompletedCount++
		return true
	}
	return false
}

func (c *AdsCadenceController) RequestSkip() bool {
	if c.State != StateSkippable || !c.SkipUnlocked {
		return false
	}
	c.State = StateCompleted
	c.GameplayAudioMuted = false
	c.SkippedCount++
	c.CompletedCount++
	return true
}

func linearize(ch uint8) float64 {
	v := float64(ch) / 255.0
	if v <= 0.03928 {
		return v / 12.92
	}
	return math.Pow((v+0.055)/1.055, 2.4)
}

func RelativeLuminance(c Rgb8) float64 {
	return 0.2126*linearize(c.R) + 0.7152*linearize(c.G) + 0.0722*linearize(c.B)
}

func ContrastRatio(a, b Rgb8) float64 {
	la := RelativeLuminance(a)
	lb := RelativeLuminance(b)
	return (math.Max(la, lb) + 0.05) / (math.Min(la, lb) + 0.05)
}

func ChooseAccessibleInk(bg Rgb8) (Rgb8, float64) {
	white := Rgb8{255, 255, 255}
	dark := Rgb8{16, 18, 22}
	rw := ContrastRatio(bg, white)
	rd := ContrastRatio(bg, dark)
	if rw >= rd {
		return white, rw
	}
	return dark, rd
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (Go)

package vramai

import "math"

const (
	IPadMaxW        uint32  = 1200
	IPadMaxH        uint32  = 800
	IPadMaxDpr      float64 = 1.0
	DefaultTargetMs float64 = 16.6666667
	DefaultCapBytes uint64  = 48 * 1024 * 1024
)

type LodTier uint8

const (
	LodUltra LodTier = iota
	LodHigh
	LodMedium
	LodEco
)

type CanvasClampResult struct {
	BackingW     uint32
	BackingH     uint32
	EffectiveDpr float64
	Rgba8Bytes   uint64
}

func clamp(v, lo, hi float64) float64 {
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func EstimateSurfaceBytes(w, h uint32, withMipmaps bool) uint64 {
	base := uint64(w) * uint64(h) * 4
	if withMipmaps {
		return (base * 4) / 3
	}
	return base
}

func ClampCanvas(cssW, cssH uint32, deviceDpr float64, isIPadOSSafari bool) CanvasClampResult {
	dpr := deviceDpr
	if dpr <= 0.5 {
		dpr = 1.0
	}
	maxDpr := 2.0
	capW, capH := 2560.0, 1440.0
	if isIPadOSSafari {
		maxDpr = IPadMaxDpr
		capW = float64(IPadMaxW)
		capH = float64(IPadMaxH)
	}
	effDpr := math.Min(dpr, maxDpr)
	if cssW == 0 {
		cssW = 320
	}
	if cssH == 0 {
		cssH = 240
	}
	rawW := float64(cssW) * effDpr
	rawH := float64(cssH) * effDpr
	if rawW > capW || rawH > capH {
		s := math.Min(capW/rawW, capH/rawH)
		rawW *= s
		rawH *= s
	}
	bw := uint32(clamp(math.Round(rawW), 160.0, capW))
	bh := uint32(clamp(math.Round(rawH), 120.0, capH))
	return CanvasClampResult{BackingW: bw, BackingH: bh, EffectiveDpr: effDpr, Rgba8Bytes: EstimateSurfaceBytes(bw, bh, false)}
}

type VramLodGovernor struct {
	Tier         LodTier
	QualityScale float64
	UsedBytes    uint64
	CapBytes     uint64
	targetMs     float64
	integralErr  float64
	prevErr      float64
	downStreak   uint32
	upStreak     uint32
}

func NewVramLodGovernor(capBytes uint64, targetMs float64) *VramLodGovernor {
	if capBytes == 0 {
		capBytes = DefaultCapBytes
	}
	if targetMs <= 4.0 {
		targetMs = DefaultTargetMs
	}
	return &VramLodGovernor{Tier: LodHigh, QualityScale: 1.0, CapBytes: capBytes, targetMs: targetMs}
}

func (g *VramLodGovernor) AllocateSurface(bytes uint64) bool {
	if g.UsedBytes+bytes > g.CapBytes {
		return false
	}
	g.UsedBytes += bytes
	return true
}

func (g *VramLodGovernor) ReleaseSurface(bytes uint64) {
	if g.UsedBytes >= bytes {
		g.UsedBytes -= bytes
	} else {
		g.UsedBytes = 0
	}
}

func (g *VramLodGovernor) StepFrame(frameMs float64) float64 {
	clamped := clamp(frameMs, 2.0, 200.0)
	err := (g.targetMs - clamped) / g.targetMs
	g.integralErr = clamp(g.integralErr+err, -8.0, 8.0)
	deriv := err - g.prevErr
	g.prevErr = err
	g.QualityScale = clamp(g.QualityScale+0.035*err+0.008*g.integralErr+0.015*deriv, 0.50, 1.00)

	pressure := float64(g.UsedBytes) / float64(g.CapBytes)
	if clamped > g.targetMs*1.18 || pressure > 0.85 {
		g.downStreak++
		g.upStreak = 0
		if g.downStreak >= 12 && g.Tier < LodEco {
			g.Tier++
			g.downStreak = 0
		}
	} else if clamped < g.targetMs*0.84 && pressure < 0.65 {
		g.upStreak++
		g.downStreak = 0
		if g.upStreak >= 45 && g.Tier > LodUltra {
			g.Tier--
			g.upStreak = 0
		}
	} else {
		g.downStreak = 0
		g.upStreak = 0
	}
	return g.QualityScale
}

// SPDX-License-Identifier: GPL-3.0-or-later
package driftguard

import (
	"math"
	"math/bits"
)

const (
	AbigayBarkGain    = 0.5125
	PetGainStdA       = 1.040
	PetGainAbigail    = 1.050
	GallopMsStdA      = 400.0
	GallopMsStdAA     = 300.0
	SkyRampWidthFt    = 19.5
	AnninneTailDeg    = 45.0
	OfficialLevelZero = uint32(0)

	FlagBarkGain      uint32 = 1 << 0
	FlagPetGain       uint32 = 1 << 1
	FlagGallopMs      uint32 = 1 << 2
	FlagSkyRampWidth  uint32 = 1 << 3
	FlagHeadStability uint32 = 1 << 4
	FlagHudPlacement  uint32 = 1 << 5
	FlagLevelZero     uint32 = 1 << 6
	FlagTailAngle     uint32 = 1 << 7
)

type DriftSeverity uint8

const (
	SeverityNone     DriftSeverity = 0
	SeverityWatch    DriftSeverity = 1
	SeverityWarning  DriftSeverity = 2
	SeverityCritical DriftSeverity = 3
)

type CusumDetector struct {
	TargetMean  float64
	AllowanceK  float64
	ThresholdH  float64
	SPos        float64
	SNeg        float64
	SampleCount uint64
	AlarmCount  uint32
}

func NewCusumDetector(target, k, h float64) *CusumDetector {
	if math.IsNaN(target) || math.IsInf(target, 0) {
		target = 0
	}
	if math.IsNaN(k) || math.IsInf(k, 0) || k < 0 {
		k = 0.5
	}
	if math.IsNaN(h) || math.IsInf(h, 0) || h <= 0 {
		h = 5.0
	}
	return &CusumDetector{TargetMean: target, AllowanceK: k, ThresholdH: h}
}

func (c *CusumDetector) Reset() {
	c.SPos = 0
	c.SNeg = 0
}

func (c *CusumDetector) Update(sample float64) DriftSeverity {
	if math.IsNaN(sample) || math.IsInf(sample, 0) {
		return SeverityCritical
	}
	diff := sample - c.TargetMean
	c.SPos = math.Max(0, c.SPos+diff-c.AllowanceK)
	c.SNeg = math.Max(0, c.SNeg-diff-c.AllowanceK)
	c.SampleCount++
	peak := math.Max(c.SPos, c.SNeg)
	if peak >= c.ThresholdH {
		c.AlarmCount++
		return SeverityCritical
	}
	if peak >= c.ThresholdH*0.70 {
		return SeverityWarning
	}
	if peak >= c.ThresholdH*0.40 {
		return SeverityWatch
	}
	return SeverityNone
}

type EwmaChart struct {
	Lambda       float64
	ControlSigma float64
	Mean         float64
	VarianceEma  float64
	SampleCount  uint64
	Initialized  bool
}

func NewEwmaChart(lambda, controlSigma float64) *EwmaChart {
	if lambda < 0.01 {
		lambda = 0.01
	} else if lambda > 0.95 {
		lambda = 0.95
	}
	if controlSigma < 1.0 {
		controlSigma = 1.0
	} else if controlSigma > 8.0 {
		controlSigma = 8.0
	}
	return &EwmaChart{Lambda: lambda, ControlSigma: controlSigma, VarianceEma: 1e-6}
}

func (e *EwmaChart) Update(sample float64) (DriftSeverity, float64) {
	if math.IsNaN(sample) || math.IsInf(sample, 0) {
		return SeverityCritical, 0
	}
	if !e.Initialized {
		e.Mean = sample
		e.VarianceEma = 1e-6
		e.SampleCount = 1
		e.Initialized = true
		return SeverityNone, 0
	}
	res := sample - e.Mean
	z := math.Abs(res) / math.Sqrt(math.Max(e.VarianceEma, 1e-9))
	e.Mean = e.Lambda*sample + (1-e.Lambda)*e.Mean
	e.VarianceEma = math.Max(1e-9, e.Lambda*res*res+(1-e.Lambda)*e.VarianceEma)
	e.SampleCount++
	if e.SampleCount < 5 {
		return SeverityNone, z
	}
	if z >= e.ControlSigma {
		return SeverityCritical, z
	}
	if z >= e.ControlSigma*0.75 {
		return SeverityWarning, z
	}
	if z >= e.ControlSigma*0.50 {
		return SeverityWatch, z
	}
	return SeverityNone, z
}

type WelfordTracker struct {
	Count  uint64
	Mean   float64
	M2     float64
	MinVal float64
	MaxVal float64
}

func NewWelfordTracker() *WelfordTracker {
	return &WelfordTracker{MinVal: math.Inf(1), MaxVal: math.Inf(-1)}
}

func (w *WelfordTracker) Push(v float64) {
	if math.IsNaN(v) || math.IsInf(v, 0) {
		return
	}
	w.Count++
	d := v - w.Mean
	w.Mean += d / float64(w.Count)
	w.M2 += d * (v - w.Mean)
	if v < w.MinVal {
		w.MinVal = v
	}
	if v > w.MaxVal {
		w.MaxVal = v
	}
}

func (w *WelfordTracker) Variance() float64 {
	if w.Count < 2 {
		return 0
	}
	return w.M2 / float64(w.Count-1)
}

func (w *WelfordTracker) StdDev() float64 {
	return math.Sqrt(math.Max(0, w.Variance()))
}

type InvariantSnapshot struct {
	AbigayBarkGain float64
	StdAPetGain    float64
	AbigailPetGain float64
	StdAGallopMs   float64
	StdAAGallopMs  float64
	SkyRampWidthFt float64
	AnninneTailDeg float64
	HeadYOffset    float64
	PoodleYOffset  float64
	RiderYOffset   float64
	HudTopPx       float64
	CanvasTopPx    float64
	StartLevelID   uint32
}

type InvariantAudit struct {
	ViolationMask    uint32
	ViolationCount   uint32
	Severity         DriftSeverity
	MaxRelativeError float64
}

func relErr(actual, expected float64) float64 {
	if math.IsNaN(actual) || math.IsInf(actual, 0) || math.IsNaN(expected) || math.IsInf(expected, 0) {
		return 1.0
	}
	denom := math.Abs(expected)
	if denom <= 1e-12 {
		denom = 1.0
	}
	return math.Abs(actual-expected) / denom
}

func AuditInvariants(snap InvariantSnapshot, relTol float64) InvariantAudit {
	if relTol < 0 || math.IsNaN(relTol) {
		relTol = 1e-6
	}
	checks := [7]struct {
		actual, expected float64
		flag             uint32
	}{
		{snap.AbigayBarkGain, AbigayBarkGain, FlagBarkGain},
		{snap.StdAPetGain, PetGainStdA, FlagPetGain},
		{snap.AbigailPetGain, PetGainAbigail, FlagPetGain},
		{snap.StdAGallopMs, GallopMsStdA, FlagGallopMs},
		{snap.StdAAGallopMs, GallopMsStdAA, FlagGallopMs},
		{snap.SkyRampWidthFt, SkyRampWidthFt, FlagSkyRampWidth},
		{snap.AnninneTailDeg, AnninneTailDeg, FlagTailAngle},
	}
	var mask uint32
	maxErr := 0.0
	for _, c := range checks {
		err := relErr(c.actual, c.expected)
		if err > maxErr {
			maxErr = err
		}
		if err > relTol {
			mask |= c.flag
		}
	}
	if math.Abs(snap.HeadYOffset-snap.PoodleYOffset) > relTol {
		mask |= FlagHeadStability
	}
	if !(snap.HudTopPx < snap.CanvasTopPx) {
		mask |= FlagHudPlacement
	}
	if snap.StartLevelID != OfficialLevelZero {
		mask |= FlagLevelZero
	}
	count := uint32(bits.OnesCount32(mask))
	critMask := FlagHudPlacement | FlagLevelZero | FlagHeadStability
	sev := SeverityNone
	if count >= 2 || (mask&critMask) != 0 {
		sev = SeverityCritical
	} else if count == 1 {
		sev = SeverityWarning
	}
	return InvariantAudit{
		ViolationMask:    mask,
		ViolationCount:   count,
		Severity:         sev,
		MaxRelativeError: maxErr,
	}
}

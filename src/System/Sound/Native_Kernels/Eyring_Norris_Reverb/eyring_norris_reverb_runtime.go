// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Geometry-Driven Eyring-Norris-Knudsen Reverb Runtime (Go)

package eyringreverb

import "math"

const (
	SpeedOfSoundMs  = 343.2
	FeetToMeters    = 0.3048
	MaxBiboFeedback = 0.96
)

type AcousticEnclosure uint8

const (
	EnclosureIndoorRoom AcousticEnclosure = iota
	EnclosureOpenPorch
	EnclosureArchway
	EnclosureMeditationHall
	EnclosureOutdoorCourtyard
)

type RoomCavity struct {
	WidthFt             float64
	LengthFt            float64
	CeilingFt           float64
	FloorAlpha          float64
	CeilingAlpha        float64
	WallAlpha           float64
	TemperatureC        float64
	RelativeHumidityPct float64
	ListenerDistanceM   float64
	Enclosure           AcousticEnclosure
}

type EarlyReflectionTap struct {
	DelaySec float64
	Gain     float64
	Pan      float64
}

type DerivedReverbProfile struct {
	VolumeM3          float64
	SurfaceAreaM2     float64
	MeanAbsorption    float64
	AirAttenuationM   float64
	Rt60Sec           float64
	RoomConstantM2    float64
	CriticalDistanceM float64
	WetGain           float64
	DryGain           float64
	PreDelaySec       float64
	SchroederFeedback float64
	HfDampingHz       float64
	BypassDryZone     bool
	EarlyTaps         [6]EarlyReflectionTap
}

func safeClamp(v, lo, hi float64) float64 {
	if math.IsNaN(v) || math.IsInf(v, 0) {
		return lo
	}
	if v < lo {
		return lo
	}
	if v > hi {
		return hi
	}
	return v
}

func sanitizeF32(v float32) float32 {
	f := float64(v)
	if math.IsNaN(f) || math.IsInf(f, 0) || math.Abs(f) < 1e-24 {
		return 0
	}
	if v > 2.0 {
		return 2.0
	}
	if v < -2.0 {
		return -2.0
	}
	return v
}

func Iso9613AirAbsorptionM(freqHz, tempC, rhPct float64) float64 {
	f := safeClamp(freqHz, 63.0, 16000.0)
	tK := safeClamp(tempC+273.15, 240.0, 330.0)
	tRel := tK / 293.15
	rh := safeClamp(rhPct, 5.0, 100.0)

	cSat := -6.8346*math.Pow(273.16/tK, 1.261) + 4.6151
	hMol := rh * math.Pow(10.0, cSat)

	frO := 24.0 + 4.04e4*hMol*((0.02+hMol)/(0.391+hMol))
	frN := math.Pow(tRel, -0.5) * (9.0 + 280.0*hMol*math.Exp(-4.170*(math.Pow(tRel, -1.0/3.0)-1.0)))

	f2 := f * f
	classic := 1.84e-11 * math.Sqrt(tRel)
	o2 := 0.01275 * math.Exp(-2239.1/tK) / (frO + f2/frO)
	n2 := 0.1068 * math.Exp(-3352.0/tK) / (frN + f2/frN)

	alphaDbM := 8.686 * f2 * (classic + math.Pow(tRel, -2.5)*(o2+n2))
	return safeClamp(alphaDbM/4.342944819, 0.0001, 0.08)
}

func DeriveEyringReverb(cavity RoomCavity, sampleRateHz float64) DerivedReverbProfile {
	fs := safeClamp(sampleRateHz, 22050.0, 192000.0)
	wM := safeClamp(cavity.WidthFt, 4.0, 5000.0) * FeetToMeters
	lM := safeClamp(cavity.LengthFt, 4.0, 5000.0) * FeetToMeters
	hM := safeClamp(cavity.CeilingFt, 7.0, 200.0) * FeetToMeters

	vol := wM * lM * hM
	sFloor := wM * lM
	sWalls := 2.0 * (wM + lM) * hM
	sTotal := 2.0*sFloor + sWalls

	aFloor := safeClamp(cavity.FloorAlpha, 0.01, 0.99)
	aCeil := safeClamp(cavity.CeilingAlpha, 0.01, 0.99)
	aWall := safeClamp(cavity.WallAlpha, 0.01, 0.99)

	if cavity.Enclosure == EnclosureOutdoorCourtyard {
		aCeil = 0.99
		aWall = safeClamp(aWall+0.55, 0.65, 0.98)
	}

	alphaBar := safeClamp((sFloor*aFloor+sFloor*aCeil+sWalls*aWall)/sTotal, 0.015, 0.985)
	mAir := Iso9613AirAbsorptionM(2000.0, cavity.TemperatureC, cavity.RelativeHumidityPct)

	if cavity.Enclosure == EnclosureOpenPorch ||
		cavity.Enclosure == EnclosureArchway ||
		cavity.Enclosure == EnclosureMeditationHall {
		return DerivedReverbProfile{
			VolumeM3:        vol,
			SurfaceAreaM2:   sTotal,
			MeanAbsorption:  alphaBar,
			AirAttenuationM: mAir,
			DryGain:         1.0,
			HfDampingHz:     safeClamp(0.42*fs, 1000.0, 18000.0),
			BypassDryZone:   true,
		}
	}

	denom := -sTotal*math.Log(1.0-alphaBar) + 4.0*mAir*vol
	rt60 := 0.35
	if denom > 1e-6 {
		rt60 = (0.161 * vol) / denom
	}
	rt60 = safeClamp(rt60, 0.08, 6.5)

	roomConst := (sTotal * alphaBar) / (1.0 - alphaBar)
	critDist := 0.141 * math.Sqrt(1.6*roomConst)
	rList := safeClamp(cavity.ListenerDistanceM, 0.6, 40.0)
	revRatio := (rList * rList) / (critDist*critDist + rList*rList)
	wet := safeClamp(0.10+0.48*revRatio, 0.04, 0.58)

	if cavity.Enclosure == EnclosureOutdoorCourtyard {
		wet *= 0.28
		rt60 = safeClamp(rt60*0.45, 0.08, 0.85)
	}

	wR, fR, cR := math.Sqrt(1.0-aWall), math.Sqrt(1.0-aFloor), math.Sqrt(1.0-aCeil)
	dists := [6]float64{0.50 * wM, 0.62 * wM, 0.50 * lM, 0.68 * lM, 0.85 * hM, 1.15 * hM}
	refls := [6]float64{wR, wR, wR, wR, fR, cR}
	pans := [6]float64{-0.75, 0.75, -0.35, 0.35, 0.0, 0.12}
	var taps [6]EarlyReflectionTap
	for i := 0; i < 6; i++ {
		d := safeClamp(dists[i], 1.2, 65.0)
		taps[i] = EarlyReflectionTap{
			DelaySec: d / SpeedOfSoundMs,
			Gain:     safeClamp((refls[i]*math.Exp(-0.5*mAir*d))/(1.0+0.25*d), 0.01, 0.65),
			Pan:      pans[i],
		}
	}

	return DerivedReverbProfile{
		VolumeM3:          vol,
		SurfaceAreaM2:     sTotal,
		MeanAbsorption:    alphaBar,
		AirAttenuationM:   mAir,
		Rt60Sec:           rt60,
		RoomConstantM2:    roomConst,
		CriticalDistanceM: critDist,
		WetGain:           wet,
		DryGain:           math.Sqrt(1.0 - 0.5*wet*wet),
		PreDelaySec:       safeClamp(((2.0*vol)/sTotal)/SpeedOfSoundMs, 0.004, 0.065),
		SchroederFeedback: safeClamp(math.Pow(10.0, (-3.0*0.037)/rt60), 0.12, MaxBiboFeedback),
		HfDampingHz:       safeClamp(11500.0*math.Exp(-18.0*mAir)*(1.0-0.35*alphaBar), 1400.0, 0.44*fs),
		BypassDryZone:     false,
		EarlyTaps:         taps,
	}
}

type combChannel struct {
	buf      []float32
	idx      int
	feedback float32
	damp     float32
	lp       float32
}

func (c *combChannel) tick(x float32) float32 {
	d := c.buf[c.idx]
	c.lp = sanitizeF32(d*(1.0-c.damp) + c.lp*c.damp)
	c.buf[c.idx] = sanitizeF32(x + c.lp*c.feedback)
	c.idx = (c.idx + 1) % len(c.buf)
	return d
}

type allpassChannel struct {
	buf      []float32
	idx      int
	feedback float32
}

func (a *allpassChannel) tick(x float32) float32 {
	d := a.buf[a.idx]
	o := sanitizeF32(-x + d)
	a.buf[a.idx] = sanitizeF32(x + d*a.feedback)
	a.idx = (a.idx + 1) % len(a.buf)
	return o
}

type SchroederReverbTank struct {
	sampleRateHz float64
	combsL       [4]combChannel
	combsR       [4]combChannel
	allpassL     [2]allpassChannel
	allpassR     [2]allpassChannel
	wetGain      float32
	dryGain      float32
	bypassed     bool
}

func NewSchroederReverbTank(sampleRateHz float64) *SchroederReverbTank {
	fs := safeClamp(sampleRateHz, 22050.0, 192000.0)
	t := &SchroederReverbTank{sampleRateHz: fs, dryGain: 1.0, bypassed: true}
	combMs := [4]float64{29.7, 37.1, 41.1, 43.7}
	apMs := [2]float64{5.0, 1.7}
	for i := 0; i < 4; i++ {
		t.combsL[i] = combChannel{buf: make([]float32, maxInt(16, int(math.Round(combMs[i]*0.001*fs))))}
		t.combsR[i] = combChannel{buf: make([]float32, maxInt(16, int(math.Round((combMs[i]+0.55)*0.001*fs))))}
	}
	for i := 0; i < 2; i++ {
		t.allpassL[i] = allpassChannel{buf: make([]float32, maxInt(8, int(math.Round(apMs[i]*0.001*fs)))), feedback: 0.5}
		t.allpassR[i] = allpassChannel{buf: make([]float32, maxInt(8, int(math.Round((apMs[i]+0.25)*0.001*fs)))), feedback: 0.5}
	}
	return t
}

func maxInt(a, b int) int {
	if a > b {
		return a
	}
	return b
}

func (t *SchroederReverbTank) Configure(p DerivedReverbProfile) {
	t.bypassed = p.BypassDryZone
	t.wetGain = float32(safeClamp(p.WetGain, 0.0, 0.85))
	t.dryGain = float32(safeClamp(p.DryGain, 0.0, 1.0))
	damp := float32(safeClamp(math.Exp((-2.0*math.Pi*p.HfDampingHz)/t.sampleRateHz), 0.02, 0.94))
	rt60 := safeClamp(p.Rt60Sec, 0.08, 6.5)
	for i := 0; i < 4; i++ {
		tl := float64(len(t.combsL[i].buf)) / t.sampleRateHz
		tr := float64(len(t.combsR[i].buf)) / t.sampleRateHz
		if t.bypassed {
			t.combsL[i].feedback = 0
			t.combsR[i].feedback = 0
		} else {
			t.combsL[i].feedback = float32(safeClamp(math.Pow(10.0, (-3.0*tl)/rt60), 0.0, MaxBiboFeedback))
			t.combsR[i].feedback = float32(safeClamp(math.Pow(10.0, (-3.0*tr)/rt60), 0.0, MaxBiboFeedback))
		}
		t.combsL[i].damp = damp
		t.combsR[i].damp = damp
	}
}

func (t *SchroederReverbTank) ProcessStereo(inL, inR, outL, outR []float32) {
	nFrames := len(inL)
	if len(inR) < nFrames {
		nFrames = len(inR)
	}
	if len(outL) < nFrames {
		nFrames = len(outL)
	}
	if len(outR) < nFrames {
		nFrames = len(outR)
	}
	if t.bypassed || t.wetGain <= 1e-6 {
		for n := 0; n < nFrames; n++ {
			outL[n] = sanitizeF32(inL[n])
			outR[n] = sanitizeF32(inR[n])
		}
		return
	}
	for n := 0; n < nFrames; n++ {
		xl := sanitizeF32(inL[n])
		xr := sanitizeF32(inR[n])
		feed := 0.25 * (xl + xr)
		var sl, sr float32
		for i := 0; i < 4; i++ {
			sl += t.combsL[i].tick(feed)
			sr += t.combsR[i].tick(feed)
		}
		for i := 0; i < 2; i++ {
			sl = t.allpassL[i].tick(sl)
			sr = t.allpassR[i].tick(sr)
		}
		outL[n] = sanitizeF32(xl*t.dryGain + sl*t.wetGain)
		outR[n] = sanitizeF32(xr*t.dryGain + sr*t.wetGain)
	}
}

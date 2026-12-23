// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio Mixing Headroom & Dynamics AI (Go)

package audiomixingheadroom

import "math"

const (
	BusCount            = 5
	CeilingDbfs         = -1.0
	AbigayYipGain       = 0.5125
	PettingGainPrimary  = 1.040
	PettingGainAbigail  = 1.050
)

type BusID int

const (
	BusTtsSpeech BusID = iota
	BusCraftedVocal
	BusFoleyLanding
	BusAmbientReverb
	BusBabylonianRaw
)

type MixFrameReport struct {
	BusInputRms            [BusCount]float64
	BusGainOut             [BusCount]float64
	CraftedReverbSend      float64
	BabylonianReverbSend   float64
	SummedPeakLinear       float64
	LimiterGainReductionDb float64
	MomentaryLufs          float64
	CrestFactorDb          float64
	BabylonianIsolated     bool
}

type HeadroomDynamicsEngine struct {
	thresholdDb  float64
	ceilingDb    float64
	ratio        float64
	kneeWidthDb  float64
	attackMs     float64
	releaseMs    float64
	sampleRateHz float64
	envLinear    float64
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

func NewHeadroomDynamicsEngine(thresholdDb, ceilingDb, ratio, kneeWidthDb, attackMs, releaseMs, sampleRateHz float64) *HeadroomDynamicsEngine {
	if ratio < 1.0 {
		ratio = 1.0
	}
	if kneeWidthDb < 0.0 {
		kneeWidthDb = 0.0
	}
	if attackMs < 0.05 {
		attackMs = 0.05
	}
	if releaseMs < 1.0 {
		releaseMs = 1.0
	}
	if sampleRateHz < 8000.0 {
		sampleRateHz = 48000.0
	}
	return &HeadroomDynamicsEngine{
		thresholdDb:  thresholdDb,
		ceilingDb:    ceilingDb,
		ratio:        ratio,
		kneeWidthDb:  kneeWidthDb,
		attackMs:     attackMs,
		releaseMs:    releaseMs,
		sampleRateHz: sampleRateHz,
	}
}

func LinearToDb(linear float64) float64 {
	mag := math.Abs(linear)
	if mag < 1e-12 {
		return -240.0
	}
	return 20.0 * math.Log10(mag)
}

func DbToLinear(db float64) float64 {
	if db <= -240.0 {
		return 0.0
	}
	return math.Pow(10.0, db/20.0)
}

func SoftKneeGainDb(inputDb, thresholdDb, ratio, kneeWidthDb float64) float64 {
	if ratio < 1.0 {
		ratio = 1.0
	}
	if kneeWidthDb < 0.0 {
		kneeWidthDb = 0.0
	}
	overshoot := inputDb - thresholdDb
	halfKnee := 0.5 * kneeWidthDb
	if 2.0*overshoot <= -kneeWidthDb {
		return 0.0
	}
	if 2.0*math.Abs(overshoot) < kneeWidthDb && kneeWidthDb > 1e-9 {
		term := overshoot + halfKnee
		return ((1.0 / ratio) - 1.0) * (term * term) / (2.0 * kneeWidthDb)
	}
	return (thresholdDb + overshoot/ratio) - inputDb
}

func (e *HeadroomDynamicsEngine) ProcessSample(sample float64) float64 {
	absIn := math.Abs(sample)
	aCoeff := math.Exp(-1000.0 / (e.attackMs * e.sampleRateHz))
	rCoeff := math.Exp(-1000.0 / (e.releaseMs * e.sampleRateHz))
	if absIn > e.envLinear {
		e.envLinear = aCoeff*e.envLinear + (1.0-aCoeff)*absIn
	} else {
		e.envLinear = rCoeff*e.envLinear + (1.0-rCoeff)*absIn
	}
	grDb := SoftKneeGainDb(LinearToDb(e.envLinear), e.thresholdDb, e.ratio, e.kneeWidthDb)
	ceilLin := DbToLinear(e.ceilingDb)
	return clamp(sample*DbToLinear(grDb), -ceilLin, ceilLin)
}

func MomentaryLufs(samples []float64) float64 {
	if len(samples) == 0 {
		return -70.0
	}
	sumSq := 0.0
	for _, s := range samples {
		sumSq += s * s
	}
	meanSq := sumSq / float64(len(samples))
	if meanSq <= 1e-12 {
		return -70.0
	}
	return clamp(-0.691+10.0*math.Log10(meanSq), -70.0, 0.0)
}

func CrestFactorDb(samples []float64) float64 {
	if len(samples) == 0 {
		return 0.0
	}
	peak, sumSq := 0.0, 0.0
	for _, s := range samples {
		a := math.Abs(s)
		if a > peak {
			peak = a
		}
		sumSq += a * a
	}
	rms := math.Sqrt(sumSq / float64(len(samples)))
	if rms <= 1e-12 || peak <= 1e-12 {
		return 0.0
	}
	return 20.0 * math.Log10(peak/rms)
}

func BusDuckGain(bus BusID, ttsActivity, vocalActivity, foleyActivity float64) float64 {
	tts := clamp(ttsActivity, 0.0, 1.0)
	voc := clamp(vocalActivity, 0.0, 1.0)
	fol := clamp(foleyActivity, 0.0, 1.0)
	switch bus {
	case BusTtsSpeech:
		return 1.0
	case BusCraftedVocal:
		return DbToLinear(-3.0 * tts)
	case BusFoleyLanding:
		return DbToLinear(-7.0*tts - 2.5*voc)
	case BusAmbientReverb:
		return DbToLinear(-10.0*tts - 4.0*voc - 1.5*fol)
	case BusBabylonianRaw:
		return DbToLinear(-12.0*tts - 3.0*voc)
	default:
		return 0.0
	}
}

func (e *HeadroomDynamicsEngine) EvaluateMixFrame(busRms [BusCount]float64, activeCharIsBabylonian bool, requestedReverbSend float64) MixFrameReport {
	var rep MixFrameReport
	rep.BabylonianIsolated = true
	ttsAct := clamp(busRms[0]*2.5, 0.0, 1.0)
	vocAct := clamp(busRms[1]*2.0, 0.0, 1.0)
	folAct := clamp(busRms[2]*2.0, 0.0, 1.0)

	energySum, peakSum := 0.0, 0.0
	for b := 0; b < BusCount; b++ {
		rms := math.Max(0.0, busRms[b])
		rep.BusInputRms[b] = rms
		g := BusDuckGain(BusID(b), ttsAct, vocAct, folAct)
		if BusID(b) == BusBabylonianRaw && !activeCharIsBabylonian {
			g = 0.0
		}
		if BusID(b) == BusCraftedVocal && activeCharIsBabylonian {
			g = 0.0
		}
		rep.BusGainOut[b] = g
		scaled := rms * g
		energySum += scaled * scaled
		peakSum += scaled * 1.4142135623730951
	}
	if !activeCharIsBabylonian {
		rep.CraftedReverbSend = clamp(requestedReverbSend, 0.0, 1.0)
	}
	rmsTotal := math.Sqrt(energySum)
	if energySum > 1e-12 {
		rep.MomentaryLufs = clamp(-0.691+10.0*math.Log10(energySum), -70.0, 0.0)
	} else {
		rep.MomentaryLufs = -70.0
	}
	if rmsTotal > 1e-12 && peakSum > 1e-12 {
		rep.CrestFactorDb = 20.0 * math.Log10(peakSum/rmsTotal)
	}
	rep.LimiterGainReductionDb = SoftKneeGainDb(LinearToDb(peakSum), e.thresholdDb, e.ratio, e.kneeWidthDb)
	rep.SummedPeakLinear = e.ProcessSample(peakSum)
	return rep
}

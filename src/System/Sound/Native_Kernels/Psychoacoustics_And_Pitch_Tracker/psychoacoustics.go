// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Psychoacoustics & YIN Pitch Tracker Kernel (Go)

package psychoacoustics

import "math"

const (
	BarkBands    = 24
	Iso226Points = 29
)

var iso226Freq = [Iso226Points]float64{
	20, 25, 31.5, 40, 50, 63, 80, 100, 125, 160,
	200, 250, 315, 400, 500, 630, 800, 1000, 1250, 1600,
	2000, 2500, 3150, 4000, 5000, 6300, 8000, 10000, 12500,
}

var iso226Af = [Iso226Points]float64{
	0.532, 0.506, 0.480, 0.455, 0.432, 0.409, 0.387, 0.367, 0.349, 0.330,
	0.315, 0.301, 0.288, 0.276, 0.267, 0.259, 0.253, 0.250, 0.246, 0.244,
	0.243, 0.243, 0.243, 0.242, 0.242, 0.245, 0.254, 0.271, 0.301,
}

var iso226Lu = [Iso226Points]float64{
	-31.6, -27.2, -23.0, -19.1, -15.9, -13.0, -10.3, -8.1, -6.2, -4.5,
	-3.1, -2.0, -1.1, -0.4, 0.0, 0.3, 0.5, 0.0, -2.7, -4.1,
	-1.0, 1.7, 2.5, 1.2, -2.1, -7.1, -11.2, -10.7, -3.1,
}

var iso226Tf = [Iso226Points]float64{
	78.5, 68.7, 59.5, 51.1, 44.0, 37.5, 31.5, 26.5, 22.1, 17.9,
	14.4, 11.4, 8.6, 6.2, 4.4, 3.0, 2.2, 2.4, 3.5, 1.7,
	-1.3, -4.2, -6.0, -5.4, -1.5, 6.0, 12.6, 13.9, 12.3,
}

var barkCentersHz = [BarkBands]float64{
	50, 150, 250, 350, 450, 570, 700, 840,
	1000, 1170, 1370, 1600, 1850, 2150, 2500, 2900,
	3400, 4000, 4800, 5800, 7000, 8500, 10500, 13500,
}

type PitchEstimate struct {
	FrequencyHz  float64
	Confidence   float64
	Aperiodicity float64
	Voiced       bool
}

type MaskingProfile struct {
	BandPowerDb       [BarkBands]float64
	ThresholdDb       [BarkBands]float64
	SmrDb             [BarkBands]float64
	TotalLoudnessSone float64
}

func HzToBark(hz float64) float64 {
	if math.IsNaN(hz) || math.IsInf(hz, 0) || hz <= 0.0 {
		return 0.0
	}
	u := hz / 7500.0
	return 13.0*math.Atan(0.00076*hz) + 3.5*math.Atan(u*u)
}

func BarkToHz(bark float64) float64 {
	b := math.Max(0.0, math.Min(24.5, bark))
	hz := math.Max(1.0, 600.0*math.Sinh(b/6.0))
	for iter := 0; iter < 8; iter++ {
		f := HzToBark(hz) - b
		u := hz / 7500.0
		df := 0.00988/(1.0+math.Pow(0.00076*hz, 2.0)) + (7.0*u/7500.0)/(1.0+math.Pow(u, 4.0))
		if math.Abs(df) < 1e-12 {
			break
		}
		nxt := hz - f/df
		if nxt > 0.0 {
			hz = nxt
		} else {
			hz *= 0.5
		}
	}
	return hz
}

func HzToErbRate(hz float64) float64 {
	if hz <= 0.0 {
		return 0.0
	}
	return 21.4 * math.Log10(1.0+0.00437*hz)
}

func ErbRateToHz(erb float64) float64 {
	e := math.Max(0.0, math.Min(45.0, erb))
	return (math.Pow(10.0, e/21.4) - 1.0) / 0.00437
}

func ErbBandwidthHz(hz float64) float64 {
	if hz < 0.0 {
		hz = 0.0
	}
	return 24.7 * (0.00437*hz + 1.0)
}

func isoAtIndex(idx int, phon float64) float64 {
	af, lu, tf := iso226Af[idx], iso226Lu[idx], iso226Tf[idx]
	ln := math.Max(0.0, math.Min(90.0, phon))
	bf := 4.47e-3*(math.Pow(10.0, 0.025*ln)-1.15) + math.Pow(0.4*math.Pow(10.0, ((tf+lu)/10.0)-9.0), af)
	if bf < 1e-12 {
		bf = 1e-12
	}
	return (10.0/af)*math.Log10(bf) - lu + 94.0
}

func Iso226SplForPhon(freqHz, phon float64) float64 {
	f := math.Max(iso226Freq[0], math.Min(iso226Freq[Iso226Points-1], freqHz))
	lo := 0
	for i := 0; i < Iso226Points-1; i++ {
		if f >= iso226Freq[i] && f <= iso226Freq[i+1] {
			lo = i
			break
		}
	}
	l0, l1 := math.Log(iso226Freq[lo]), math.Log(iso226Freq[lo+1])
	t := 0.0
	if l1 > l0 {
		t = (math.Log(f) - l0) / (l1 - l0)
	}
	s0, s1 := isoAtIndex(lo, phon), isoAtIndex(lo+1, phon)
	return s0 + (s1-s0)*t
}

func PhonToSone(phon float64) float64 {
	p := math.Max(0.0, math.Min(120.0, phon))
	if p >= 40.0 {
		return math.Pow(2.0, (p-40.0)/10.0)
	}
	return math.Pow(p/40.0, 2.642)
}

func SchroederSpreadingDb(dzBark float64) float64 {
	dz := math.Max(-24.0, math.Min(24.0, dzBark)) + 0.474
	return 15.81 + 7.5*dz - 17.5*math.Sqrt(1.0+dz*dz)
}

func ComputeBarkMasking(bandEnergy [BarkBands]float64, absOffsetDb float64) MaskingProfile {
	var prof MaskingProfile
	var spread [BarkBands]float64
	for i := 0; i < BarkBands; i++ {
		e := bandEnergy[i]
		if e < 1e-18 {
			e = 1e-18
		}
		prof.BandPowerDb[i] = 10.0*math.Log10(e) + absOffsetDb
	}
	for j := 0; j < BarkBands; j++ {
		ej := bandEnergy[j]
		if ej < 0.0 {
			ej = 0.0
		}
		for i := 0; i < BarkBands; i++ {
			spread[i] += ej * math.Pow(10.0, SchroederSpreadingDb(float64(i-j))/10.0)
		}
	}
	soneSum := 0.0
	for i := 0; i < BarkBands; i++ {
		s := spread[i]
		if s < 1e-18 {
			s = 1e-18
		}
		maskDb := 10.0*math.Log10(s) + absOffsetDb - 14.5
		absThr := Iso226SplForPhon(barkCentersHz[i], 3.0)
		thr := math.Max(maskDb, absThr)
		prof.ThresholdDb[i] = thr
		prof.SmrDb[i] = prof.BandPowerDb[i] - thr
		if excess := prof.BandPowerDb[i] - absThr; excess > 0.0 {
			soneSum += PhonToSone(math.Min(90.0, excess)) / 24.0
		}
	}
	prof.TotalLoudnessSone = soneSum
	return prof
}

func EstimatePitchYin(samples []float64, sampleRate, minHz, maxHz, threshold float64) PitchEstimate {
	if len(samples) < 64 {
		return PitchEstimate{Aperiodicity: 1.0}
	}
	sr := math.Max(8000.0, math.Min(192000.0, sampleRate))
	fLo := math.Max(30.0, math.Min(sr*0.25, minHz))
	fHi := math.Max(fLo+10.0, math.Min(sr*0.45, maxHz))
	thr := math.Max(0.02, math.Min(0.50, threshold))

	half := len(samples) / 2
	tauMin := int(math.Floor(sr / fHi))
	if tauMin < 2 {
		tauMin = 2
	}
	tauMax := int(math.Ceil(sr / fLo))
	if tauMax >= half {
		tauMax = half - 1
	}
	if tauMin >= tauMax {
		return PitchEstimate{Aperiodicity: 1.0}
	}

	cmnd := make([]float64, tauMax+1)
	cmnd[0] = 1.0
	runningSum := 0.0
	for tau := 1; tau <= tauMax; tau++ {
		s := 0.0
		for j := 0; j < half; j++ {
			d := samples[j] - samples[j+tau]
			s += d * d
		}
		runningSum += s
		if runningSum > 1e-18 {
			cmnd[tau] = s * float64(tau) / runningSum
		} else {
			cmnd[tau] = 1.0
		}
	}

	bestTau := 0
	voiced := false
	for tau := tauMin; tau <= tauMax; tau++ {
		if cmnd[tau] < thr {
			for tau+1 <= tauMax && cmnd[tau+1] < cmnd[tau] {
				tau++
			}
			bestTau = tau
			voiced = true
			break
		}
	}
	if bestTau == 0 {
		minVal := 2.0
		for tau := tauMin; tau <= tauMax; tau++ {
			if cmnd[tau] < minVal {
				minVal = cmnd[tau]
				bestTau = tau
			}
		}
		voiced = minVal < thr*1.5
	}

	refined := float64(bestTau)
	if bestTau > tauMin && bestTau < tauMax {
		denom := 2.0 * (2.0*cmnd[bestTau] - cmnd[bestTau+1] - cmnd[bestTau-1])
		if math.Abs(denom) > 1e-12 {
			shift := (cmnd[bestTau-1] - cmnd[bestTau+1]) / denom
			if math.Abs(shift) <= 0.5 {
				refined += shift
			}
		}
	}
	aper := math.Max(0.0, math.Min(1.0, cmnd[bestTau]))
	freq := 0.0
	if refined > 0.0 {
		freq = sr / refined
	}
	return PitchEstimate{FrequencyHz: freq, Confidence: 1.0 - aper, Aperiodicity: aper, Voiced: voiced}
}

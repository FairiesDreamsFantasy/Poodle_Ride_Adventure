// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Deterministic 32-Bus Audio Mixer & Graph Kernel (Go)

package voicemixer

import "math"

const (
	MaxBuses  = 32
	MaxVoices = 64

	BusMaster             = 0
	BusPoodleVocals       = 1
	BusHoofsteps          = 2
	BusJumpLandings       = 3
	BusEnvironmentReverb  = 4
	BusAmbience           = 5
	BusBgm                = 6
	BusUiTts              = 7
	BusBabylonianIsolated = 8
)

func Sanitize(x float64) float64 {
	if math.IsNaN(x) || math.IsInf(x, 0) || math.Abs(x) < 1e-24 {
		return 0.0
	}
	return x
}

func DbToLinear(db float64) float64 {
	if math.IsNaN(db) || math.IsInf(db, 0) || db <= -144.0 {
		return 0.0
	}
	if db > 36.0 {
		db = 36.0
	}
	return math.Pow(10.0, db/20.0)
}

func LinearToDb(lin float64) float64 {
	if math.IsNaN(lin) || math.IsInf(lin, 0) || lin <= 1e-7 {
		return -140.0
	}
	return 20.0 * math.Log10(lin)
}

func TimeConstCoeff(timeSec, sampleRate float64) float64 {
	sr := math.Max(8000.0, math.Min(192000.0, sampleRate))
	if math.IsNaN(timeSec) || math.IsInf(timeSec, 0) || timeSec <= 1e-6 {
		return 1.0
	}
	return 1.0 - math.Exp(-1.0/(timeSec*sr))
}

func EqualPowerPan(pan float64) (float64, float64) {
	p := math.Max(-1.0, math.Min(1.0, Sanitize(pan)))
	theta := (p + 1.0) * (math.Pi * 0.25)
	return math.Cos(theta), math.Sin(theta)
}

func EqualPowerCrossfade(xfade float64) (float64, float64) {
	x := math.Max(0.0, math.Min(1.0, Sanitize(xfade)))
	theta := x * (math.Pi * 0.5)
	return math.Cos(theta), math.Sin(theta)
}

func SoftClipTanh(x, drive float64) float64 {
	c := Sanitize(x)
	d := math.Max(0.25, math.Min(12.0, Sanitize(drive)))
	norm := math.Tanh(d)
	if math.Abs(norm) < 1e-9 {
		return c
	}
	return math.Tanh(c*d) / norm
}

type SmoothParam struct {
	Current, Target, Coeff, MinVal, MaxVal float64
}

func NewSmoothParam(initial, timeSec, sr, minVal, maxVal float64) SmoothParam {
	v := math.Max(minVal, math.Min(maxVal, Sanitize(initial)))
	return SmoothParam{
		Current: v, Target: v, Coeff: TimeConstCoeff(timeSec, sr),
		MinVal: minVal, MaxVal: maxVal,
	}
}

func (p *SmoothParam) SetTarget(v float64) {
	p.Target = math.Max(p.MinVal, math.Min(p.MaxVal, Sanitize(v)))
}

func (p *SmoothParam) Step() float64 {
	delta := p.Target - p.Current
	if math.Abs(delta) < 1e-12 {
		p.Current = p.Target
	} else {
		p.Current += delta * p.Coeff
	}
	return Sanitize(p.Current)
}

type BusSend struct {
	TargetBus int
	Gain      float64
	PreFader  bool
}

type BusMeter struct {
	PeakL, PeakR, RmsSqL, RmsSqR float64
	AttackCoeff, ReleaseCoeff    float64
	ClipSamples                  uint64
}

func (mt *BusMeter) Update(l, r float64) {
	al, ar := math.Abs(l), math.Abs(r)
	if al > 1.0 || ar > 1.0 {
		mt.ClipSamples++
	}
	cl := mt.ReleaseCoeff
	if al > mt.PeakL {
		cl = mt.AttackCoeff
	}
	cr := mt.ReleaseCoeff
	if ar > mt.PeakR {
		cr = mt.AttackCoeff
	}
	mt.PeakL = Sanitize(mt.PeakL + (al-mt.PeakL)*cl)
	mt.PeakR = Sanitize(mt.PeakR + (ar-mt.PeakR)*cr)
	mt.RmsSqL = Sanitize(mt.RmsSqL + (l*l-mt.RmsSqL)*mt.ReleaseCoeff)
	mt.RmsSqR = Sanitize(mt.RmsSqR + (r*r-mt.RmsSqR)*mt.ReleaseCoeff)
}

type BusNode struct {
	Active, Muted, Solo bool
	ParentBus           int
	SoftClipEnabled     bool
	SoftClipDrive       float64
	FaderGain, Pan      SmoothParam
	Sends               []BusSend
	Meter               BusMeter
	AccumL, AccumR      float64
	OutL, OutR          float64
}

type VoiceSlot struct {
	VoiceID            uint32
	Active             bool
	BusID              int
	Priority           int
	AgeSec             float64
	RmsLevel           float64
	IsProtectedCrafted bool
}

type AudioGraphMixer struct {
	SampleRate float64
	MaxVoices  int
	Buses      [MaxBuses]BusNode
	TopoOrder  []int
	Voices     [MaxVoices]VoiceSlot
}

func NewAudioGraphMixer(sampleRate float64, maxVoices int) *AudioGraphMixer {
	sr := math.Max(8000.0, math.Min(192000.0, sampleRate))
	if maxVoices < 4 {
		maxVoices = 4
	}
	if maxVoices > MaxVoices {
		maxVoices = MaxVoices
	}
	m := &AudioGraphMixer{SampleRate: sr, MaxVoices: maxVoices}
	for i := 0; i < MaxBuses; i++ {
		m.Buses[i] = BusNode{
			ParentBus:     -1,
			SoftClipDrive: 1.5,
			FaderGain:     NewSmoothParam(1.0, 0.010, sr, 0.0, 8.0),
			Pan:           NewSmoothParam(0.0, 0.010, sr, -1.0, 1.0),
			Meter: BusMeter{
				AttackCoeff:  TimeConstCoeff(0.002, sr),
				ReleaseCoeff: TimeConstCoeff(0.250, sr),
			},
		}
	}
	m.Buses[0].Active = true
	m.Buses[0].SoftClipEnabled = true
	m.Buses[0].SoftClipDrive = 1.25
	for i := 1; i <= BusBabylonianIsolated; i++ {
		m.Buses[i].Active = true
		m.Buses[i].ParentBus = 0
	}
	m.RebuildTopology()
	return m
}

func (m *AudioGraphMixer) AddSend(src, dst int, gainDb float64, preFader bool) bool {
	if src < 0 || src >= MaxBuses || dst < 0 || dst >= MaxBuses || src == dst {
		return false
	}
	if src == BusBabylonianIsolated && dst == BusEnvironmentReverb {
		return false
	}
	m.Buses[src].Sends = append(m.Buses[src].Sends, BusSend{TargetBus: dst, Gain: DbToLinear(gainDb), PreFader: preFader})
	return m.RebuildTopology()
}

func (m *AudioGraphMixer) RebuildTopology() bool {
	var inDeg [MaxBuses]int
	activeTotal := 0
	for i := 0; i < MaxBuses; i++ {
		if !m.Buses[i].Active {
			continue
		}
		activeTotal++
		p := m.Buses[i].ParentBus
		if p >= 0 && p < MaxBuses && m.Buses[p].Active {
			inDeg[p]++
		}
		for _, s := range m.Buses[i].Sends {
			if s.TargetBus >= 0 && s.TargetBus < MaxBuses && m.Buses[s.TargetBus].Active {
				inDeg[s.TargetBus]++
			}
		}
	}
	queue := make([]int, 0, MaxBuses)
	for i := 0; i < MaxBuses; i++ {
		if m.Buses[i].Active && inDeg[i] == 0 {
			queue = append(queue, i)
		}
	}
	m.TopoOrder = m.TopoOrder[:0]
	for len(queue) > 0 {
		u := queue[0]
		queue = queue[1:]
		m.TopoOrder = append(m.TopoOrder, u)
		p := m.Buses[u].ParentBus
		if p >= 0 && p < MaxBuses && m.Buses[p].Active {
			inDeg[p]--
			if inDeg[p] == 0 {
				queue = append(queue, p)
			}
		}
		for _, s := range m.Buses[u].Sends {
			if s.TargetBus >= 0 && s.TargetBus < MaxBuses && m.Buses[s.TargetBus].Active {
				inDeg[s.TargetBus]--
				if inDeg[s.TargetBus] == 0 {
					queue = append(queue, s.TargetBus)
				}
			}
		}
	}
	return len(m.TopoOrder) == activeTotal
}

func (m *AudioGraphMixer) ClearAccumulators() {
	for i := 0; i < MaxBuses; i++ {
		m.Buses[i].AccumL = 0.0
		m.Buses[i].AccumR = 0.0
	}
}

func (m *AudioGraphMixer) InjectBus(busID int, l, r float64) {
	if busID >= 0 && busID < MaxBuses && m.Buses[busID].Active {
		m.Buses[busID].AccumL += Sanitize(l)
		m.Buses[busID].AccumR += Sanitize(r)
	}
}

func (m *AudioGraphMixer) ProcessFrame() (float64, float64) {
	anySolo := false
	for i := 1; i < MaxBuses; i++ {
		if m.Buses[i].Active && m.Buses[i].Solo {
			anySolo = true
			break
		}
	}
	for _, id := range m.TopoOrder {
		b := &m.Buses[id]
		inL, inR := Sanitize(b.AccumL), Sanitize(b.AccumR)
		for _, s := range b.Sends {
			if s.PreFader {
				m.Buses[s.TargetBus].AccumL += inL * s.Gain
				m.Buses[s.TargetBus].AccumR += inR * s.Gain
			}
		}
		gain := b.FaderGain.Step()
		pl, pr := EqualPowerPan(b.Pan.Step())
		audible := !b.Muted && (id == 0 || !anySolo || b.Solo)
		var outL, outR float64
		if audible {
			outL = inL * gain * pl * math.Sqrt2
			outR = inR * gain * pr * math.Sqrt2
		}
		if b.SoftClipEnabled {
			outL = SoftClipTanh(outL, b.SoftClipDrive)
			outR = SoftClipTanh(outR, b.SoftClipDrive)
		}
		b.OutL, b.OutR = Sanitize(outL), Sanitize(outR)
		b.Meter.Update(b.OutL, b.OutR)
		for _, s := range b.Sends {
			if !s.PreFader {
				m.Buses[s.TargetBus].AccumL += b.OutL * s.Gain
				m.Buses[s.TargetBus].AccumR += b.OutR * s.Gain
			}
		}
		if b.ParentBus >= 0 && b.ParentBus < MaxBuses {
			m.Buses[b.ParentBus].AccumL += b.OutL
			m.Buses[b.ParentBus].AccumR += b.OutR
		}
	}
	return m.Buses[0].OutL, m.Buses[0].OutR
}

// SPDX-License-Identifier: GPL-3.0-or-later
package accessibilityaria

import "math"

const (
	MaxQueue           = 32
	HistorySize        = 16
	IpadosMinStaggerMs = 180.0
	MinTouchTargetPx   = 44.0
)

type Politeness uint8

const (
	Polite    Politeness = 0
	Assertive Politeness = 1
	Emergency Politeness = 2
)

type CompassSector uint8

const (
	CompassN  CompassSector = 0
	CompassNE CompassSector = 1
	CompassE  CompassSector = 2
	CompassSE CompassSector = 3
	CompassS  CompassSector = 4
	CompassSW CompassSector = 5
	CompassW  CompassSector = 6
	CompassNW CompassSector = 7
)

type Utterance struct {
	SemanticHash        uint64
	CategoryID          uint32
	Politeness          Politeness
	QueuedAtMs          float64
	EstimatedDurationMs float64
	CharCount           uint16
}

type ContrastAudit struct {
	Ratio           float64
	PassesAANormal  bool
	PassesAALarge   bool
	PassesAAANormal bool
}

type historyEntry struct {
	hash     uint64
	spokenMs float64
	valid    bool
}

type AriaScheduler struct {
	queue                []Utterance
	history              [HistorySize]historyEntry
	histCursor           int
	cooldownMs           float64
	minStaggerMs         float64
	nextAllowedMs        float64
	SuppressedDuplicates uint32
}

func Fnv1a64(bytes []byte) uint64 {
	var h uint64 = 14695981039346656037
	for _, b := range bytes {
		h ^= uint64(b)
		h *= 1099511628211
	}
	return h
}

func NewAriaScheduler(dedupCooldownMs, minStaggerMs float64) *AriaScheduler {
	if math.IsNaN(dedupCooldownMs) || dedupCooldownMs < 0 {
		dedupCooldownMs = 1800.0
	}
	if math.IsNaN(minStaggerMs) || minStaggerMs < IpadosMinStaggerMs {
		minStaggerMs = IpadosMinStaggerMs
	}
	return &AriaScheduler{
		queue:        make([]Utterance, 0, MaxQueue),
		cooldownMs:   dedupCooldownMs,
		minStaggerMs: minStaggerMs,
	}
}

func (s *AriaScheduler) isDuplicate(hash uint64, nowMs float64) bool {
	for _, h := range s.history {
		if h.valid && h.hash == hash && (nowMs-h.spokenMs) < s.cooldownMs {
			return true
		}
	}
	for _, u := range s.queue {
		if u.SemanticHash == hash {
			return true
		}
	}
	return false
}

func (s *AriaScheduler) Enqueue(hash uint64, catID uint32, p Politeness, nowMs, estMs float64, chars uint16) bool {
	if math.IsNaN(nowMs) || math.IsInf(nowMs, 0) {
		return false
	}
	if p != Emergency && s.isDuplicate(hash, nowMs) {
		s.SuppressedDuplicates++
		return false
	}
	if p == Emergency {
		s.queue = s.queue[:0]
	}
	if len(s.queue) >= MaxQueue {
		drop := 0
		for i := 1; i < len(s.queue); i++ {
			if s.queue[i].Politeness < s.queue[drop].Politeness {
				drop = i
			}
		}
		if s.queue[drop].Politeness > p {
			return false
		}
		s.queue = append(s.queue[:drop], s.queue[drop+1:]...)
	}
	if math.IsNaN(estMs) || estMs <= 50 {
		estMs = 450.0
	}
	u := Utterance{
		SemanticHash:        hash,
		CategoryID:          catID,
		Politeness:          p,
		QueuedAtMs:          nowMs,
		EstimatedDurationMs: estMs,
		CharCount:           chars,
	}
	pos := len(s.queue)
	for pos > 0 && s.queue[pos-1].Politeness < p {
		pos--
	}
	s.queue = append(s.queue, Utterance{})
	copy(s.queue[pos+1:], s.queue[pos:])
	s.queue[pos] = u
	return true
}

func (s *AriaScheduler) PollNext(nowMs float64) (Utterance, bool) {
	if len(s.queue) == 0 || math.IsNaN(nowMs) {
		return Utterance{}, false
	}
	if s.queue[0].Politeness != Emergency && nowMs < s.nextAllowedMs {
		return Utterance{}, false
	}
	next := s.queue[0]
	s.queue = s.queue[1:]
	s.history[s.histCursor] = historyEntry{hash: next.SemanticHash, spokenMs: nowMs, valid: true}
	s.histCursor = (s.histCursor + 1) % HistorySize
	s.nextAllowedMs = nowMs + s.minStaggerMs
	return next, true
}

type CompassHysteresis struct {
	Current       CompassSector
	hysteresisDeg float64
	initialized   bool
}

func NewCompassHysteresis(hysteresisDeg float64) *CompassHysteresis {
	if hysteresisDeg < 0 {
		hysteresisDeg = 0
	} else if hysteresisDeg > 15 {
		hysteresisDeg = 15
	}
	return &CompassHysteresis{hysteresisDeg: hysteresisDeg}
}

func (c *CompassHysteresis) Update(headingDeg float64) (CompassSector, bool) {
	if math.IsNaN(headingDeg) || math.IsInf(headingDeg, 0) {
		return c.Current, false
	}
	deg := math.Mod(headingDeg, 360.0)
	if deg < 0 {
		deg += 360.0
	}
	raw := CompassSector(uint8(math.Floor((deg+22.5)/45.0)) & 7)
	if !c.initialized {
		c.Current = raw
		c.initialized = true
		return c.Current, true
	}
	center := float64(c.Current) * 45.0
	delta := math.Mod(deg-center+540.0, 360.0) - 180.0
	if delta < -180.0 {
		delta += 360.0
	}
	if math.Abs(delta) <= 22.5+c.hysteresisDeg {
		return c.Current, false
	}
	if raw != c.Current {
		c.Current = raw
		return c.Current, true
	}
	return c.Current, false
}

func EstimateSpeechMs(chars, commas, stops uint32, rate float64) float64 {
	if math.IsNaN(rate) || rate < 0.4 || rate > 3.0 {
		rate = 1.0
	}
	total := (float64(chars)*62.0)/rate + (float64(commas)*160.0+float64(stops)*320.0)/math.Sqrt(rate)
	return math.Max(IpadosMinStaggerMs, total)
}

func srgbLinear(c uint8) float64 {
	s := float64(c) / 255.0
	if s <= 0.03928 {
		return s / 12.92
	}
	return math.Pow((s+0.055)/1.055, 2.4)
}

func AuditContrast(br, bg, bb, fr, fg, fb uint8) ContrastAudit {
	l1 := 0.2126*srgbLinear(br) + 0.7152*srgbLinear(bg) + 0.0722*srgbLinear(bb)
	l2 := 0.2126*srgbLinear(fr) + 0.7152*srgbLinear(fg) + 0.0722*srgbLinear(fb)
	ratio := (math.Max(l1, l2) + 0.05) / (math.Min(l1, l2) + 0.05)
	return ContrastAudit{
		Ratio:           ratio,
		PassesAANormal:  ratio >= 4.5,
		PassesAALarge:   ratio >= 3.0,
		PassesAAANormal: ratio >= 7.0,
	}
}

func TouchTargetAccessible(w, h float64) bool {
	return !math.IsNaN(w) && !math.IsNaN(h) && w >= MinTouchTargetPx && h >= MinTouchTargetPx
}

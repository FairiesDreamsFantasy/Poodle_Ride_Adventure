// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Audio Ring Buffer, Resampler & Prosody Runtime (Go)

package audiobufferandprosody

import "math"

const (
	RingCapacity = 4096
	ringMask     = RingCapacity - 1
)

type StereoSpscRing struct {
	left      [RingCapacity]float32
	right     [RingCapacity]float32
	writeIdx  uint32
	readIdx   uint32
	Overruns  uint64
	Underruns uint64
}

func (r *StereoSpscRing) AvailableRead() uint32  { return r.writeIdx - r.readIdx }
func (r *StereoSpscRing) AvailableWrite() uint32 { return RingCapacity - r.AvailableRead() }

func (r *StereoSpscRing) Push(left, right []float32) uint32 {
	req := len(left)
	if len(right) < req {
		req = len(right)
	}
	avail := int(r.AvailableWrite())
	n := req
	if n > avail {
		r.Overruns += uint64(n - avail)
		n = avail
	}
	for i := 0; i < n; i++ {
		slot := (r.writeIdx + uint32(i)) & ringMask
		l, rt := left[i], right[i]
		if math.IsNaN(float64(l)) || math.IsInf(float64(l), 0) {
			l = 0
		}
		if math.IsNaN(float64(rt)) || math.IsInf(float64(rt), 0) {
			rt = 0
		}
		r.left[slot], r.right[slot] = l, rt
	}
	r.writeIdx += uint32(n)
	return uint32(n)
}

func (r *StereoSpscRing) Pop(left, right []float32) uint32 {
	req := len(left)
	if len(right) < req {
		req = len(right)
	}
	avail := int(r.AvailableRead())
	n := req
	if n > avail {
		r.Underruns += uint64(n - avail)
		n = avail
	}
	for i := 0; i < n; i++ {
		slot := (r.readIdx + uint32(i)) & ringMask
		left[i], right[i] = r.left[slot], r.right[slot]
	}
	for i := n; i < req; i++ {
		left[i], right[i] = 0, 0
	}
	r.readIdx += uint32(n)
	return uint32(n)
}

func BlackmanSinc(x float64, halfTaps int) float64 {
	if halfTaps <= 0 {
		return 0
	}
	ax := math.Abs(x)
	if ax >= float64(halfTaps) {
		return 0
	}
	sinc := 1.0
	if ax >= 1.0e-8 {
		sinc = math.Sin(math.Pi*x) / (math.Pi * x)
	}
	ratio := x / float64(halfTaps)
	win := 0.42 + 0.50*math.Cos(math.Pi*ratio) + 0.08*math.Cos(2.0*math.Pi*ratio)
	return sinc * win
}

func Fnv1a64(text string) uint64 {
	var h uint64 = 14695981039346656037
	for i := 0; i < len(text); i++ {
		h ^= uint64(text[i])
		h *= 1099511628211
	}
	return h
}

type TtsUtterance struct {
	TextHash         uint64
	Priority         uint32
	ScheduledMs      float64
	DurationEstMs    float64
	InterruptCurrent bool
}

type IpadosTtsScheduler struct {
	minStaggerMs   float64
	dedupWindowMs  float64
	lastDispatchMs float64
	lastSpokenMs   float64
	lastSpokenHash uint64
	queue          []TtsUtterance
}

func NewIpadosTtsScheduler(ipadosSafeMode bool) IpadosTtsScheduler {
	stagger := 45.0
	if ipadosSafeMode {
		stagger = 180.0
	}
	return IpadosTtsScheduler{
		minStaggerMs:   stagger,
		dedupWindowMs:  650.0,
		lastDispatchMs: -10000.0,
		lastSpokenMs:   -10000.0,
		queue:          make([]TtsUtterance, 0, 32),
	}
}

func (s *IpadosTtsScheduler) Enqueue(text string, priority uint32, interrupt bool, nowMs float64) bool {
	if len(text) == 0 {
		return false
	}
	h := Fnv1a64(text)
	if h == s.lastSpokenHash && (nowMs-s.lastSpokenMs) < s.dedupWindowMs {
		return false
	}
	for _, u := range s.queue {
		if u.TextHash == h {
			return false
		}
	}
	if interrupt {
		s.queue = s.queue[:0]
	}
	if len(s.queue) >= 32 {
		return false
	}
	est := math.Max(260.0, math.Min(9000.0, float64(len(text))*62.0))
	entry := TtsUtterance{h, priority, nowMs, est, interrupt}
	pos := len(s.queue)
	for i, u := range s.queue {
		if u.Priority < priority {
			pos = i
			break
		}
	}
	s.queue = append(s.queue, TtsUtterance{})
	copy(s.queue[pos+1:], s.queue[pos:])
	s.queue[pos] = entry
	return true
}

func (s *IpadosTtsScheduler) PollNext(nowMs float64) (TtsUtterance, bool) {
	if len(s.queue) == 0 || (nowMs-s.lastDispatchMs) < s.minStaggerMs {
		return TtsUtterance{}, false
	}
	nxt := s.queue[0]
	s.queue = s.queue[1:]
	s.lastDispatchMs = nowMs
	s.lastSpokenHash = nxt.TextHash
	s.lastSpokenMs = nowMs
	return nxt, true
}

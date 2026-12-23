// SPDX-License-Identifier: GPL-3.0-or-later
package babylonianisolation

type Subject int

const (
	SubjectNone Subject = iota
	SubjectOlgaOlivia
	SubjectChloe
)

type ChaoticSample struct {
	SuperficialDx      float64
	SuperficialDy      float64
	NoisePettingSample float64
	ChaoticBarkHz      float64
	Quarantined        bool
}

type Sandbox struct {
	Subject Subject
	rng     uint32
}

func NewSandbox(subj Subject, seed uint32) *Sandbox {
	if seed == 0 {
		seed = 0x517CC1B7
	}
	return &Sandbox{Subject: subj, rng: seed}
}

func (s *Sandbox) nextU32() uint32 {
	x := s.rng
	if x == 0 {
		x = 0x9E3779B9
	}
	x ^= x << 13
	x ^= x >> 17
	x ^= x << 5
	s.rng = x
	return x
}

func bipolar(raw uint32) float64 {
	return (float64(raw&0x00FFFFFF)/float64(0x00FFFFFF))*2.0 - 1.0
}

func (s *Sandbox) StepChaotic() ChaoticSample {
	r1, r2, r3 := s.nextU32(), s.nextU32(), s.nextU32()
	return ChaoticSample{
		SuperficialDx:      2.4 * bipolar(r1),
		SuperficialDy:      3.1 * bipolar(r2),
		NoisePettingSample: 0.38 * bipolar(r3),
		ChaoticBarkHz:      380.0 + 190.0*(0.5*(bipolar(r1^r3)+1.0)),
		Quarantined:        true,
	}
}

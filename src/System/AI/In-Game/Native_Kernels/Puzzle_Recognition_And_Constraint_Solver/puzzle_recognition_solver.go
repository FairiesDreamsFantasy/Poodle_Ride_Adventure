// SPDX-License-Identifier: GPL-3.0-or-later
package puzzlesolver

import (
	"math"
	"math/bits"
)

const MaxVars = 16

type RhythmClass uint8

const (
	RhythmUnknown         RhythmClass = 0
	RhythmStdAGallop400Ms RhythmClass = 1
	RhythmStdAAGallop300  RhythmClass = 2
	RhythmNyhabinghiSlow  RhythmClass = 3
)

type CspRelation uint8

const (
	RelNotEqual CspRelation = 0
	RelLessThan CspRelation = 1
	RelAdjacent CspRelation = 2
)

type CspEdge struct {
	VarA     int
	VarB     int
	Relation CspRelation
}

type CspResult struct {
	Solvable     bool
	Iterations   uint32
	PrunedValues uint32
	Assignment   [MaxVars]int
}

type SwitchEvaluation struct {
	Complete          bool
	RemainingSwitches uint32
	ProgressRatio     float64
}

type ConstraintSolver struct {
	varCount int
	domains  [MaxVars]uint16
	edges    []CspEdge
}

func NewConstraintSolver(varCount int, initialDomain uint16) *ConstraintSolver {
	if varCount < 0 {
		varCount = 0
	} else if varCount > MaxVars {
		varCount = MaxVars
	}
	s := &ConstraintSolver{varCount: varCount}
	for i := 0; i < varCount; i++ {
		s.domains[i] = initialDomain
	}
	return s
}

func (s *ConstraintSolver) AddEdge(varA, varB int, rel CspRelation) bool {
	if varA < 0 || varA >= s.varCount || varB < 0 || varB >= s.varCount || varA == varB {
		return false
	}
	s.edges = append(s.edges, CspEdge{VarA: varA, VarB: varB, Relation: rel})
	return true
}

func relOk(a, b int, rel CspRelation) bool {
	switch rel {
	case RelNotEqual:
		return a != b
	case RelLessThan:
		return a < b
	case RelAdjacent:
		d := a - b
		return d == 1 || d == -1
	default:
		return a != b
	}
}

func revise(domA *uint16, domB uint16, rel CspRelation, reversed bool, pruned *uint32) bool {
	orig := *domA
	var kept uint16
	for va := 0; va < 16; va++ {
		if ((orig >> va) & 1) == 0 {
			continue
		}
		ok := false
		for vb := 0; vb < 16; vb++ {
			if ((domB >> vb) & 1) == 0 {
				continue
			}
			if (reversed && relOk(vb, va, rel)) || (!reversed && relOk(va, vb, rel)) {
				ok = true
				break
			}
		}
		if ok {
			kept |= uint16(1) << va
		} else {
			*pruned++
		}
	}
	*domA = kept
	return kept != orig
}

func (s *ConstraintSolver) runAc3(doms *[MaxVars]uint16, iters, pruned *uint32) bool {
	changed := true
	for changed && *iters < 256 {
		changed = false
		*iters++
		for _, e := range s.edges {
			if revise(&doms[e.VarA], doms[e.VarB], e.Relation, false, pruned) {
				changed = true
				if doms[e.VarA] == 0 {
					return false
				}
			}
			if revise(&doms[e.VarB], doms[e.VarA], e.Relation, true, pruned) {
				changed = true
				if doms[e.VarB] == 0 {
					return false
				}
			}
		}
	}
	return true
}

func (s *ConstraintSolver) backtrack(doms [MaxVars]uint16, res *CspResult, depth int) bool {
	if depth > MaxVars {
		return false
	}
	var iters, pruned uint32
	ok := s.runAc3(&doms, &iters, &pruned)
	res.Iterations += iters
	res.PrunedValues += pruned
	if !ok {
		return false
	}
	bestVar := -1
	bestSize := 99
	for i := 0; i < s.varCount; i++ {
		sz := bits.OnesCount16(doms[i])
		if sz == 0 {
			return false
		}
		if sz > 1 && sz < bestSize {
			bestSize = sz
			bestVar = i
		}
	}
	if bestVar < 0 {
		for i := 0; i < s.varCount; i++ {
			res.Assignment[i] = bits.TrailingZeros16(doms[i])
		}
		return true
	}
	d := doms[bestVar]
	for v := 0; v < 16; v++ {
		if ((d >> v) & 1) == 0 {
			continue
		}
		branch := doms
		branch[bestVar] = uint16(1) << v
		if s.backtrack(branch, res, depth+1) {
			return true
		}
	}
	return false
}

func (s *ConstraintSolver) Solve() CspResult {
	var res CspResult
	for i := range res.Assignment {
		res.Assignment[i] = -1
	}
	if s.varCount == 0 {
		return res
	}
	res.Solvable = s.backtrack(s.domains, &res, 0)
	return res
}

func GridTransformD4(mask uint16, op uint8) uint16 {
	var out uint16
	mode := op & 7
	for r := uint8(0); r < 4; r++ {
		for c := uint8(0); c < 4; c++ {
			if ((mask >> (r*4 + c)) & 1) == 0 {
				continue
			}
			var nr, nc uint8
			switch mode {
			case 0:
				nr, nc = r, c
			case 1:
				nr, nc = c, 3-r
			case 2:
				nr, nc = 3-r, 3-c
			case 3:
				nr, nc = 3-c, r
			case 4:
				nr, nc = r, 3-c
			case 5:
				nr, nc = 3-r, c
			case 6:
				nr, nc = c, r
			default:
				nr, nc = 3-c, 3-r
			}
			out |= uint16(1) << (nr*4 + nc)
		}
	}
	return out
}

func GridCanonicalD4(mask uint16) uint16 {
	best := uint16(0xFFFF)
	for op := uint8(0); op < 8; op++ {
		cand := GridTransformD4(mask, op)
		if cand < best {
			best = cand
		}
	}
	return best
}

func ClassifyRhythm(intervalsMs []float64, tolRatio float64) RhythmClass {
	if len(intervalsMs) < 3 {
		return RhythmUnknown
	}
	if math.IsNaN(tolRatio) || tolRatio <= 0 || tolRatio >= 0.5 {
		tolRatio = 0.15
	}
	sum := 0.0
	for _, ms := range intervalsMs {
		if math.IsNaN(ms) || math.IsInf(ms, 0) || ms <= 0 {
			return RhythmUnknown
		}
		sum += ms
	}
	avg := sum / float64(len(intervalsMs))
	if math.Abs(avg-400.0) <= 400.0*tolRatio {
		return RhythmStdAGallop400Ms
	}
	if math.Abs(avg-300.0) <= 300.0*tolRatio {
		return RhythmStdAAGallop300
	}
	if avg >= 550.0 && avg <= 1250.0 {
		return RhythmNyhabinghiSlow
	}
	return RhythmUnknown
}

func EvaluateSwitches(currentMask, targetMask uint64) SwitchEvaluation {
	total := uint32(bits.OnesCount64(targetMask))
	if total == 0 {
		return SwitchEvaluation{Complete: true, ProgressRatio: 1.0}
	}
	done := uint32(bits.OnesCount64(currentMask & targetMask))
	rem := total - done
	return SwitchEvaluation{
		Complete:          rem == 0,
		RemainingSwitches: rem,
		ProgressRatio:     float64(done) / float64(total),
	}
}

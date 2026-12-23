// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (Go)

package utilityai

import "math"

type CurveKind uint8

const (
	CurveLinear CurveKind = iota
	CurvePolynomial
	CurveLogistic
	CurveExponential
	CurveBell
)

func Clamp01(x float64) float64 {
	if x < 0.0 {
		return 0.0
	}
	if x > 1.0 {
		return 1.0
	}
	return x
}

type ResponseCurve struct {
	Kind     CurveKind
	Slope    float64
	Exponent float64
	ShiftX   float64
	ShiftY   float64
	Invert   bool
}

func (c ResponseCurve) Evaluate(normX float64) float64 {
	x := Clamp01(normX)
	y := 0.0
	switch c.Kind {
	case CurveLinear:
		y = c.Slope*(x-c.ShiftX) + c.ShiftY
	case CurvePolynomial:
		base := math.Max(0.0, x-c.ShiftX)
		expK := c.Exponent
		if expK <= 0.0 {
			expK = 1.0
		}
		y = c.Slope*math.Pow(base, expK) + c.ShiftY
	case CurveLogistic:
		k := c.Slope
		if math.Abs(k) <= 1e-6 {
			k = 8.0
		}
		arg := -k * (x - c.ShiftX)
		if arg > 40.0 {
			y = 0.0
		} else if arg < -40.0 {
			y = 1.0
		} else {
			y = (1.0 / (1.0 + math.Exp(arg))) + c.ShiftY
		}
	case CurveExponential:
		rate := c.Slope
		if rate <= 0.0 {
			rate = 2.0
		}
		dx := math.Max(0.0, x-c.ShiftX)
		y = math.Exp(-rate*dx) + c.ShiftY
	case CurveBell:
		sigma := c.Slope
		if sigma <= 1e-4 {
			sigma = 0.2
		}
		d := (x - c.ShiftX) / sigma
		y = math.Exp(-0.5*d*d) + c.ShiftY
	default:
		y = x
	}
	y = Clamp01(y)
	if c.Invert {
		return 1.0 - y
	}
	return y
}

type Consideration struct {
	BlackboardKey uint32
	MinInput      float64
	MaxInput      float64
	Weight        float64
	Curve         ResponseCurve
}

type UtilityAction struct {
	ActionID        uint32
	BasePriority    float64
	HysteresisBonus float64
	Considerations  []Consideration
}

type Blackboard struct {
	values         [64]float64
	present        [64]bool
	ActiveActionID uint32
	Tick           uint64
}

func (b *Blackboard) Set(key uint32, val float64) {
	if key < 64 {
		b.values[key] = val
		b.present[key] = true
	}
}

func (b *Blackboard) Get(key uint32, fallback float64) float64 {
	if key < 64 && b.present[key] {
		return b.values[key]
	}
	return fallback
}

type DecisionResult struct {
	ChosenActionID   uint32
	ChosenScore      float64
	RunnerUpScore    float64
	ConfidenceMargin float64
	Switched         bool
}

func Compensate(rawProduct float64, count int) float64 {
	s := Clamp01(rawProduct)
	if count <= 1 {
		return s
	}
	modFactor := 1.0 - (1.0 / float64(count))
	makeup := (1.0 - s) * modFactor
	return Clamp01(s + makeup*s)
}

func ScoreAction(act UtilityAction, bb *Blackboard) float64 {
	if len(act.Considerations) == 0 {
		return Clamp01(act.BasePriority)
	}
	prod := 1.0
	for _, c := range act.Considerations {
		raw := bb.Get(c.BlackboardKey, c.MinInput)
		span := c.MaxInput - c.MinInput
		norm := 0.0
		if math.Abs(span) > 1e-9 {
			norm = (raw - c.MinInput) / span
		}
		sc := c.Curve.Evaluate(norm)
		w := c.Weight
		if w <= 0.0 {
			w = 1.0
		}
		prod *= math.Pow(Clamp01(sc), w)
		if prod <= 1e-9 {
			return 0.0
		}
	}
	base := act.BasePriority
	if base <= 0.0 {
		base = 1.0
	}
	total := Compensate(prod, len(act.Considerations)) * base
	if bb.ActiveActionID == act.ActionID && act.HysteresisBonus > 0.0 {
		total += act.HysteresisBonus
	}
	return total
}

func SelectAction(actions []UtilityAction, bb *Blackboard) DecisionResult {
	best := -1.0
	second := -1.0
	var bestID uint32
	for _, act := range actions {
		sc := ScoreAction(act, bb)
		if sc > best {
			second = best
			best = sc
			bestID = act.ActionID
		} else if sc > second {
			second = sc
		}
	}
	chosen := math.Max(0.0, best)
	runner := math.Max(0.0, second)
	switched := bb.ActiveActionID != bestID
	bb.ActiveActionID = bestID
	bb.Tick++
	return DecisionResult{
		ChosenActionID:   bestID,
		ChosenScore:      chosen,
		RunnerUpScore:    runner,
		ConfidenceMargin: chosen - runner,
		Switched:         switched,
	}
}

type MarkovPredictor struct {
	states int
	matrix [][]float64
	dist   []float64
}

func NewMarkovPredictor(stateCount int) *MarkovPredictor {
	n := stateCount
	if n < 1 {
		n = 1
	}
	mat := make([][]float64, n)
	dist := make([]float64, n)
	for i := 0; i < n; i++ {
		mat[i] = make([]float64, n)
		mat[i][i] = 1.0
		dist[i] = 1.0 / float64(n)
	}
	return &MarkovPredictor{states: n, matrix: mat, dist: dist}
}

func (m *MarkovPredictor) SetRow(row int, probs []float64) {
	if row < 0 || row >= m.states || len(probs) < m.states {
		return
	}
	sum := 0.0
	for j := 0; j < m.states; j++ {
		p := math.Max(0.0, probs[j])
		m.matrix[row][j] = p
		sum += p
	}
	if sum > 1e-12 {
		for j := 0; j < m.states; j++ {
			m.matrix[row][j] /= sum
		}
	} else {
		m.matrix[row][row] = 1.0
	}
}

func (m *MarkovPredictor) Step(steps int) {
	next := make([]float64, m.states)
	for s := 0; s < steps; s++ {
		norm := 0.0
		for j := 0; j < m.states; j++ {
			acc := 0.0
			for i := 0; i < m.states; i++ {
				acc += m.dist[i] * m.matrix[i][j]
			}
			next[j] = acc
			norm += acc
		}
		if norm > 1e-12 {
			for j := 0; j < m.states; j++ {
				m.dist[j] = next[j] / norm
			}
		}
	}
}

func (m *MarkovPredictor) Argmax() int {
	best := 0
	for i := 1; i < m.states; i++ {
		if m.dist[i] > m.dist[best] {
			best = i
		}
	}
	return best
}

type BayesianBeliefTracker struct {
	Posterior []float64
	epsilon   float64
}

func NewBayesianBeliefTracker(hypothesisCount int, laplaceEpsilon float64) *BayesianBeliefTracker {
	n := hypothesisCount
	if n < 1 {
		n = 1
	}
	if laplaceEpsilon <= 0.0 {
		laplaceEpsilon = 1e-6
	}
	post := make([]float64, n)
	for i := 0; i < n; i++ {
		post[i] = 1.0 / float64(n)
	}
	return &BayesianBeliefTracker{Posterior: post, epsilon: laplaceEpsilon}
}

func (b *BayesianBeliefTracker) Update(likelihoods []float64) bool {
	if len(likelihoods) < len(b.Posterior) {
		return false
	}
	denom := 0.0
	unnorm := make([]float64, len(b.Posterior))
	for i := range b.Posterior {
		unnorm[i] = b.Posterior[i] * (math.Max(0.0, likelihoods[i]) + b.epsilon)
		denom += unnorm[i]
	}
	if denom <= 1e-18 {
		return false
	}
	for i := range b.Posterior {
		b.Posterior[i] = unnorm[i] / denom
	}
	return true
}

func (b *BayesianBeliefTracker) EntropyBits() float64 {
	h := 0.0
	for _, p := range b.Posterior {
		if p > 1e-15 {
			h -= p * math.Log2(p)
		}
	}
	return h
}

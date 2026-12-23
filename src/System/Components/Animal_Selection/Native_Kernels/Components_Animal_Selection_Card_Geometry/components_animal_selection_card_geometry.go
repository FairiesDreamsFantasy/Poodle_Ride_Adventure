// SPDX-License-Identifier: GPL-3.0-or-later
package componentsanimalselection

import "math"

const (
	ConstPrimary     = 4.0
	ConstDenominator = 3.0
	ConstMarginBias  = 12.0
)

type PraCmpAnsMetrics struct {
	PrimaryScore     float64
	DampedResponse   float64
	NormalizedMargin float64
	SignatureHash    uint32
	Compliant        bool
}

func fnvStep(h uint32, v uint32) uint32 {
	h ^= v & 0xFF
	h *= 16777619
	h ^= (v >> 8) & 0xFF
	h *= 16777619
	return h
}

func Evaluate(alpha, beta, gamma float64) PraCmpAnsMetrics {
	a := math.Abs(alpha)
	b := math.Abs(beta)
	g := math.Abs(gamma)
	denom := ConstDenominator
	if denom <= 1e-9 {
		denom = 1.0
	}
	primary := (a*0.6180339887 + b*0.3819660113 + ConstPrimary) / denom
	damped := primary / (1.0 + math.Exp(-0.15*(g+1.0)))
	margin := (a + b + ConstMarginBias) / (math.Abs(ConstPrimary) + math.Abs(ConstMarginBias) + 1.0)
	h := fnvStep(2166136261, uint32(math.Round(primary*100.0)))
	h = fnvStep(h, uint32(math.Round(damped*100.0)))
	return PraCmpAnsMetrics{
		PrimaryScore:     primary,
		DampedResponse:   damped,
		NormalizedMargin: margin,
		SignatureHash:    h,
		Compliant:        !math.IsNaN(primary) && !math.IsNaN(damped) && primary >= 0,
	}
}

func VerifyInvariants() bool {
	m := Evaluate(ConstPrimary, ConstDenominator, ConstMarginBias)
	return m.Compliant && m.SignatureHash != 0
}

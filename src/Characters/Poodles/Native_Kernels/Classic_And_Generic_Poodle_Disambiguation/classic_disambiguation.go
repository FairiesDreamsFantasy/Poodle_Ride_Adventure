// SPDX-License-Identifier: GPL-3.0-or-later
package classicdisambiguation

import "strings"

type PoodleToken int

const (
	TokenUnresolved PoodleToken = iota
	TokenAbigayRoseKone
	TokenAnninneAmelia
	TokenDymondDaisy
	TokenAbigailMarigold
	TokenClassicWhiteA
	TokenClassicWhiteAA
	TokenGenericSmall
	TokenGenericYellow
)

type BarkRule int

const (
	RuleNone BarkRule = iota
	RuleBowToggleable
	RuleClassicALocked
	RuleClassicAALocked
	RuleGenericSynth
)

type IdentityProfile struct {
	Token             PoodleToken
	Rule              BarkRule
	GallopPeriodMs    float64
	PettingGain       float64
	AllowBowSynthesis bool
}

func DisambiguateSlug(slug string) PoodleToken {
	norm := strings.NewReplacer("-", "_", " ", "_").Replace(strings.ToLower(strings.TrimSpace(slug)))
	switch norm {
	case "abigay_rose_kone", "abigay":
		return TokenAbigayRoseKone
	case "anninne_amelia_rose_julisus", "anninne_amelia":
		return TokenAnninneAmelia
	case "dymond_daisy_qin_reynolds", "dymond":
		return TokenDymondDaisy
	case "abigail_marigold_kenyatta", "abigail":
		return TokenAbigailMarigold
	case "classic_white_a", "classic_white_poodle":
		return TokenClassicWhiteA
	case "classic_white_aa":
		return TokenClassicWhiteAA
	case "generic_small", "small_poodle":
		return TokenGenericSmall
	case "generic_yellow", "yellow_poodle":
		return TokenGenericYellow
	default:
		return TokenUnresolved
	}
}

func ResolveProfile(token PoodleToken) IdentityProfile {
	switch token {
	case TokenAbigayRoseKone:
		return IdentityProfile{token, RuleBowToggleable, 400.0, 1.040, true}
	case TokenAnninneAmelia:
		return IdentityProfile{token, RuleBowToggleable, 400.0, 1.040, true}
	case TokenDymondDaisy:
		return IdentityProfile{token, RuleBowToggleable, 400.0, 1.040, true}
	case TokenAbigailMarigold:
		return IdentityProfile{token, RuleBowToggleable, 300.0, 1.050, true}
	case TokenClassicWhiteA:
		return IdentityProfile{token, RuleClassicALocked, 400.0, 1.000, false}
	case TokenClassicWhiteAA:
		return IdentityProfile{token, RuleClassicAALocked, 300.0, 1.000, false}
	case TokenGenericSmall:
		return IdentityProfile{token, RuleGenericSynth, 380.0, 1.000, false}
	case TokenGenericYellow:
		return IdentityProfile{token, RuleGenericSynth, 410.0, 1.000, false}
	default:
		return IdentityProfile{TokenUnresolved, RuleNone, 0, 0, false}
	}
}

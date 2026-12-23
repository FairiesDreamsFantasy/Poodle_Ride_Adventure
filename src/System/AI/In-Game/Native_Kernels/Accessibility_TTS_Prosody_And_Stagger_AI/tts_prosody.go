// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (Go)

package ttsai

import (
	"math"
	"unicode"
)

const (
	IPadOSMinStaggerMs float64 = 180.0
	MaxRetries         uint32  = 3
	BaseWpm            float64 = 165.0
)

type SpeechMood uint8

const (
	MoodNeutral SpeechMood = iota
	MoodStorybook
	MoodNavigation
	MoodLandmark
	MoodUrgent
	MoodCelebration
)

type VerbosityProfile uint8

const (
	VerbosityConcise VerbosityProfile = iota
	VerbosityBalanced
	VerbosityDetailed
)

type SchedulerState uint8

const (
	StateIdle SchedulerState = iota
	StateSpeaking
	StateCooldown
	StateBackoff
)

type ProsodyEnvelope struct {
	Rate        float64
	Pitch       float64
	Volume      float64
	PrePauseMs  float64
	PostPauseMs float64
}

type UtteranceTiming struct {
	WordCount      int
	ClauseBreaks   int
	SentenceBreaks int
	SpeechMs       float64
	PauseMs        float64
	TotalMs        float64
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

type TtsProsodyScheduler struct {
	State           SchedulerState
	Verbosity       VerbosityProfile
	lastSpeakMs     float64
	cooldownUntilMs float64
	minStaggerMs    float64
	retryCount      uint32
	DispatchedCount uint32
	DroppedCount    uint32
}

func NewTtsProsodyScheduler(verbosity VerbosityProfile, minStaggerMs float64) *TtsProsodyScheduler {
	if minStaggerMs < IPadOSMinStaggerMs {
		minStaggerMs = IPadOSMinStaggerMs
	}
	return &TtsProsodyScheduler{
		State:        StateIdle,
		Verbosity:    verbosity,
		lastSpeakMs:  -1e9,
		minStaggerMs: minStaggerMs,
	}
}

func ComputeProsody(mood SpeechMood, userRateScale float64) ProsodyEnvelope {
	if userRateScale <= 0.0 {
		userRateScale = 1.0
	}
	scale := clamp(userRateScale, 0.70, 1.40)
	baseRate, pitch, vol, pre, post := 1.0, 1.0, 1.0, 0.0, 120.0
	switch mood {
	case MoodStorybook:
		baseRate, pitch, vol, pre, post = 0.92, 0.98, 0.96, 80.0, 220.0
	case MoodNavigation:
		baseRate, pitch, vol, pre, post = 1.08, 1.02, 1.00, 0.0, 90.0
	case MoodLandmark:
		baseRate, pitch, vol, pre, post = 0.98, 1.05, 1.00, 40.0, 160.0
	case MoodUrgent:
		baseRate, pitch, vol, pre, post = 1.18, 1.12, 1.00, 0.0, 60.0
	case MoodCelebration:
		baseRate, pitch, vol, pre, post = 1.04, 1.14, 1.00, 50.0, 180.0
	}
	return ProsodyEnvelope{
		Rate:        clamp(baseRate*scale, 0.75, 1.35),
		Pitch:       clamp(pitch, 0.85, 1.20),
		Volume:      clamp(vol, 0.20, 1.00),
		PrePauseMs:  pre,
		PostPauseMs: post,
	}
}

func EstimateTiming(text string, rate float64) UtteranceTiming {
	if len(text) == 0 {
		return UtteranceTiming{}
	}
	inWord := false
	words, clauses, sentences := 0, 0, 0
	pauseMs := 0.0
	for _, r := range text {
		if unicode.IsLetter(r) || unicode.IsDigit(r) || r == '\'' {
			if !inWord {
				words++
				inWord = true
			}
		} else {
			inWord = false
			switch r {
			case ',':
				clauses++
				pauseMs += 140.0
			case ';', ':':
				clauses++
				pauseMs += 220.0
			case '.', '!', '?':
				sentences++
				pauseMs += 340.0
			}
		}
	}
	if rate <= 0.0 {
		rate = 1.0
	}
	clampedRate := clamp(rate, 0.50, 2.00)
	speechMs := float64(words) * ((60000.0 / BaseWpm) / clampedRate)
	scaledPause := pauseMs / math.Sqrt(clampedRate)
	return UtteranceTiming{
		WordCount:      words,
		ClauseBreaks:   clauses,
		SentenceBreaks: sentences,
		SpeechMs:       speechMs,
		PauseMs:        scaledPause,
		TotalMs:        speechMs + scaledPause,
	}
}

func PassesVerbosity(verbosity VerbosityProfile, priority uint32) bool {
	switch verbosity {
	case VerbosityConcise:
		return priority >= 3
	case VerbosityBalanced:
		return priority >= 2
	default:
		return true
	}
}

func (s *TtsProsodyScheduler) CanDispatch(nowMs float64, isUrgent bool) bool {
	if isUrgent {
		return (nowMs - s.lastSpeakMs) >= (0.5 * s.minStaggerMs)
	}
	if s.State == StateSpeaking || nowMs < s.cooldownUntilMs {
		return false
	}
	return (nowMs - s.lastSpeakMs) >= s.minStaggerMs
}

func (s *TtsProsodyScheduler) Dispatch(nowMs, estimatedMs float64, isUrgent bool) float64 {
	if !s.CanDispatch(nowMs, isUrgent) {
		wait := math.Max((s.lastSpeakMs+s.minStaggerMs)-nowMs, s.cooldownUntilMs-nowMs)
		if wait <= 0.0 {
			return s.minStaggerMs
		}
		return wait
	}
	if estimatedMs <= 0.0 {
		estimatedMs = 250.0
	}
	s.State = StateSpeaking
	s.lastSpeakMs = nowMs
	s.cooldownUntilMs = nowMs + estimatedMs + s.minStaggerMs
	s.retryCount = 0
	s.DispatchedCount++
	return 0.0
}

func (s *TtsProsodyScheduler) OnComplete(nowMs float64) {
	s.State = StateCooldown
	s.cooldownUntilMs = nowMs + s.minStaggerMs
	s.retryCount = 0
}

func (s *TtsProsodyScheduler) OnStall(nowMs float64) float64 {
	if s.retryCount >= MaxRetries {
		s.State = StateIdle
		s.retryCount = 0
		s.DroppedCount++
		s.cooldownUntilMs = nowMs + s.minStaggerMs
		return -1.0
	}
	backoff := s.minStaggerMs * float64(uint32(1)<<s.retryCount)
	s.retryCount++
	s.State = StateBackoff
	s.cooldownUntilMs = nowMs + backoff
	return backoff
}

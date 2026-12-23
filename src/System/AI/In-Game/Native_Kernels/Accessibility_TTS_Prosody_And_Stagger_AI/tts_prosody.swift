// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (Swift)

import Foundation

public enum SpeechMood: UInt8 {
    case neutral = 0
    case storybook = 1
    case navigation = 2
    case landmark = 3
    case urgent = 4
    case celebration = 5
}

public enum VerbosityProfile: UInt8 {
    case concise = 0
    case balanced = 1
    case detailed = 2
}

public enum SchedulerState: UInt8 {
    case idle = 0
    case speaking = 1
    case cooldown = 2
    case backoff = 3
}

public struct ProsodyEnvelope {
    public let rate: Double
    public let pitch: Double
    public let volume: Double
    public let prePauseMs: Double
    public let postPauseMs: Double
}

public struct UtteranceTiming {
    public let wordCount: Int
    public let clauseBreaks: Int
    public let sentenceBreaks: Int
    public let speechMs: Double
    public let pauseMs: Double
    public let totalMs: Double
}

public final class TtsProsodyScheduler {
    public static let iPadOSMinStaggerMs: Double = 180.0
    public static let maxRetries: Int = 3
    public static let baseWpm: Double = 165.0

    public private(set) var state: SchedulerState = .idle
    public let verbosity: VerbosityProfile
    public private(set) var dispatchedCount: Int = 0
    public private(set) var droppedCount: Int = 0

    private var lastSpeakMs: Double = -1e9
    private var cooldownUntilMs: Double = 0.0
    private let minStaggerMs: Double
    private var retryCount: Int = 0

    public init(verbosity: VerbosityProfile = .balanced, minStaggerMs: Double = iPadOSMinStaggerMs) {
        self.verbosity = verbosity
        self.minStaggerMs = max(minStaggerMs, Self.iPadOSMinStaggerMs)
    }

    private static func clamp(_ v: Double, _ lo: Double, _ hi: Double) -> Double {
        min(hi, max(lo, v))
    }

    public static func computeProsody(mood: SpeechMood, userRateScale: Double = 1.0) -> ProsodyEnvelope {
        let scale = clamp(userRateScale > 0.0 ? userRateScale : 1.0, 0.70, 1.40)
        let (r, p, v, pre, post): (Double, Double, Double, Double, Double)
        switch mood {
        case .storybook:   (r, p, v, pre, post) = (0.92, 0.98, 0.96, 80.0, 220.0)
        case .navigation:  (r, p, v, pre, post) = (1.08, 1.02, 1.00, 0.0, 90.0)
        case .landmark:    (r, p, v, pre, post) = (0.98, 1.05, 1.00, 40.0, 160.0)
        case .urgent:      (r, p, v, pre, post) = (1.18, 1.12, 1.00, 0.0, 60.0)
        case .celebration: (r, p, v, pre, post) = (1.04, 1.14, 1.00, 50.0, 180.0)
        case .neutral:     (r, p, v, pre, post) = (1.00, 1.00, 1.00, 0.0, 120.0)
        }
        return ProsodyEnvelope(
            rate: clamp(r * scale, 0.75, 1.35),
            pitch: clamp(p, 0.85, 1.20),
            volume: clamp(v, 0.20, 1.00),
            prePauseMs: pre,
            postPauseMs: post
        )
    }

    public static func estimateTiming(text: String, rate: Double = 1.0) -> UtteranceTiming {
        guard !text.isEmpty else {
            return UtteranceTiming(wordCount: 0, clauseBreaks: 0, sentenceBreaks: 0, speechMs: 0, pauseMs: 0, totalMs: 0)
        }
        var inWord = false
        var words = 0, clauses = 0, sentences = 0
        var pauseMs = 0.0
        for ch in text {
            if ch.isLetter || ch.isNumber || ch == "'" {
                if !inWord { words += 1; inWord = true }
            } else {
                inWord = false
                if ch == "," { clauses += 1; pauseMs += 140.0 }
                else if ch == ";" || ch == ":" { clauses += 1; pauseMs += 220.0 }
                else if ch == "." || ch == "!" || ch == "?" { sentences += 1; pauseMs += 340.0 }
            }
        }
        let clampedRate = clamp(rate > 0.0 ? rate : 1.0, 0.50, 2.00)
        let speechMs = Double(words) * ((60000.0 / baseWpm) / clampedRate)
        let scaledPause = pauseMs / sqrt(clampedRate)
        return UtteranceTiming(
            wordCount: words,
            clauseBreaks: clauses,
            sentenceBreaks: sentences,
            speechMs: speechMs,
            pauseMs: scaledPause,
            totalMs: speechMs + scaledPause
        )
    }

    public static func passesVerbosity(_ verbosity: VerbosityProfile, priority: Int) -> Bool {
        switch verbosity {
        case .concise: return priority >= 3
        case .balanced: return priority >= 2
        case .detailed: return true
        }
    }

    public func canDispatch(nowMs: Double, isUrgent: Bool = false) -> Bool {
        if isUrgent { return (nowMs - lastSpeakMs) >= (0.5 * minStaggerMs) }
        if state == .speaking || nowMs < cooldownUntilMs { return false }
        return (nowMs - lastSpeakMs) >= minStaggerMs
    }

    public func dispatch(nowMs: Double, estimatedMs: Double, isUrgent: Bool = false) -> Double {
        if !canDispatch(nowMs: nowMs, isUrgent: isUrgent) {
            let wait = max((lastSpeakMs + minStaggerMs) - nowMs, cooldownUntilMs - nowMs)
            return wait > 0.0 ? wait : minStaggerMs
        }
        state = .speaking
        lastSpeakMs = nowMs
        cooldownUntilMs = nowMs + (estimatedMs > 0.0 ? estimatedMs : 250.0) + minStaggerMs
        retryCount = 0
        dispatchedCount += 1
        return 0.0
    }

    public func onComplete(nowMs: Double) {
        state = .cooldown
        cooldownUntilMs = nowMs + minStaggerMs
        retryCount = 0
    }

    public func onStall(nowMs: Double) -> Double? {
        if retryCount >= Self.maxRetries {
            state = .idle
            retryCount = 0
            droppedCount += 1
            cooldownUntilMs = nowMs + minStaggerMs
            return nil
        }
        let backoff = minStaggerMs * Double(1 << retryCount)
        retryCount += 1
        state = .backoff
        cooldownUntilMs = nowMs + backoff
        return backoff
    }
}

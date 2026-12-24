// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (C# 12)

using System;

namespace PoodleRideAdventure.System.AI.Tts
{
    public enum SpeechMood : byte
    {
        Neutral = 0,
        Storybook = 1,
        Navigation = 2,
        Landmark = 3,
        Urgent = 4,
        Celebration = 5
    }

    public enum VerbosityProfile : byte
    {
        Concise = 0,
        Balanced = 1,
        Detailed = 2
    }

    public enum SchedulerState : byte
    {
        Idle = 0,
        Speaking = 1,
        Cooldown = 2,
        Backoff = 3
    }

    public readonly record struct ProsodyEnvelope(
        double Rate,
        double Pitch,
        double Volume,
        double PrePauseMs,
        double PostPauseMs);

    public readonly record struct UtteranceTiming(
        int WordCount,
        int ClauseBreaks,
        int SentenceBreaks,
        double SpeechMs,
        double PauseMs,
        double TotalMs);

    public sealed class TtsProsodyScheduler
    {
        public const double IPadOSMinStaggerMs = 180.0;
        public const uint MaxRetries = 3U;
        public const double BaseWpm = 165.0;

        public SchedulerState State { get; private set; } = SchedulerState.Idle;
        public VerbosityProfile Verbosity { get; }
        public uint DispatchedCount { get; private set; }
        public uint DroppedCount { get; private set; }

        private double _lastSpeakMs = -1e9;
        private double _cooldownUntilMs;
        private readonly double _minStaggerMs;
        private uint _retryCount;

        public TtsProsodyScheduler(VerbosityProfile verbosity = VerbosityProfile.Balanced, double minStaggerMs = IPadOSMinStaggerMs)
        {
            Verbosity = verbosity;
            _minStaggerMs = Math.Max(minStaggerMs, IPadOSMinStaggerMs);
        }

        public static ProsodyEnvelope ComputeProsody(SpeechMood mood, double userRateScale = 1.0)
        {
            double scale = Math.Clamp(userRateScale > 0.0 ? userRateScale : 1.0, 0.70, 1.40);
            (double r, double p, double v, double pre, double post) = mood switch
            {
                SpeechMood.Storybook => (0.92, 0.98, 0.96, 80.0, 220.0),
                SpeechMood.Navigation => (1.08, 1.02, 1.00, 0.0, 90.0),
                SpeechMood.Landmark => (0.98, 1.05, 1.00, 40.0, 160.0),
                SpeechMood.Urgent => (1.18, 1.12, 1.00, 0.0, 60.0),
                SpeechMood.Celebration => (1.04, 1.14, 1.00, 50.0, 180.0),
                _ => (1.00, 1.00, 1.00, 0.0, 120.0)
            };
            return new ProsodyEnvelope(
                Math.Clamp(r * scale, 0.75, 1.35),
                Math.Clamp(p, 0.85, 1.20),
                Math.Clamp(v, 0.20, 1.00),
                pre,
                post);
        }

        public static UtteranceTiming EstimateTiming(string? text, double rate = 1.0)
        {
            if (string.IsNullOrEmpty(text))
            {
                return new UtteranceTiming(0, 0, 0, 0.0, 0.0, 0.0);
            }
            bool inWord = false;
            int words = 0, clauses = 0, sentences = 0;
            double pauseMs = 0.0;

            foreach (char c in text)
            {
                if (char.IsLetterOrDigit(c) || c == '\'')
                {
                    if (!inWord) { words++; inWord = true; }
                }
                else
                {
                    inWord = false;
                    if (c == ',') { clauses++; pauseMs += 140.0; }
                    else if (c is ';' or ':') { clauses++; pauseMs += 220.0; }
                    else if (c is '.' or '!' or '?') { sentences++; pauseMs += 340.0; }
                }
            }
            double clampedRate = Math.Clamp(rate > 0.0 ? rate : 1.0, 0.50, 2.00);
            double speechMs = words * ((60000.0 / BaseWpm) / clampedRate);
            double scaledPause = pauseMs / Math.Sqrt(clampedRate);
            return new UtteranceTiming(words, clauses, sentences, speechMs, scaledPause, speechMs + scaledPause);
        }

        public static bool PassesVerbosity(VerbosityProfile verbosity, uint priority) => verbosity switch
        {
            VerbosityProfile.Concise => priority >= 3U,
            VerbosityProfile.Balanced => priority >= 2U,
            _ => true
        };

        public bool CanDispatch(double nowMs, bool isUrgent = false)
        {
            if (isUrgent) return (nowMs - _lastSpeakMs) >= (0.5 * _minStaggerMs);
            if (State == SchedulerState.Speaking) return false;
            if (nowMs < _cooldownUntilMs) return false;
            return (nowMs - _lastSpeakMs) >= _minStaggerMs;
        }

        public double Dispatch(double nowMs, double estimatedMs, bool isUrgent = false)
        {
            if (!CanDispatch(nowMs, isUrgent))
            {
                double wait = Math.Max((_lastSpeakMs + _minStaggerMs) - nowMs, _cooldownUntilMs - nowMs);
                return wait > 0.0 ? wait : _minStaggerMs;
            }
            State = SchedulerState.Speaking;
            _lastSpeakMs = nowMs;
            _cooldownUntilMs = nowMs + (estimatedMs > 0.0 ? estimatedMs : 250.0) + _minStaggerMs;
            _retryCount = 0U;
            DispatchedCount++;
            return 0.0;
        }

        public void OnComplete(double nowMs)
        {
            State = SchedulerState.Cooldown;
            _cooldownUntilMs = nowMs + _minStaggerMs;
            _retryCount = 0U;
        }

        public double OnStall(double nowMs)
        {
            if (_retryCount >= MaxRetries)
            {
                State = SchedulerState.Idle;
                _retryCount = 0U;
                DroppedCount++;
                _cooldownUntilMs = nowMs + _minStaggerMs;
                return -1.0;
            }
            double backoff = _minStaggerMs * (1U << (int)_retryCount);
            _retryCount++;
            State = SchedulerState.Backoff;
            _cooldownUntilMs = nowMs + backoff;
            return backoff;
        }
    }
}

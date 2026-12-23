// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Accessibility TTS Prosody & Stagger AI (Java)

package com.poodlerideadventure.ai.tts;

public final class TtsProsodyScheduler {
    public static final double IPADOS_MIN_STAGGER_MS = 180.0;
    public static final int MAX_RETRIES = 3;
    public static final double BASE_WPM = 165.0;

    public enum SpeechMood {
        NEUTRAL, STORYBOOK, NAVIGATION, LANDMARK, URGENT, CELEBRATION
    }

    public enum VerbosityProfile {
        CONCISE, BALANCED, DETAILED
    }

    public enum SchedulerState {
        IDLE, SPEAKING, COOLDOWN, BACKOFF
    }

    public record ProsodyEnvelope(double rate, double pitch, double volume, double prePauseMs, double postPauseMs) {}
    public record UtteranceTiming(int wordCount, int clauseBreaks, int sentenceBreaks, double speechMs, double pauseMs, double totalMs) {}

    private SchedulerState state = SchedulerState.IDLE;
    private final VerbosityProfile verbosity;
    private double lastSpeakMs = -1e9;
    private double cooldownUntilMs;
    private final double minStaggerMs;
    private int retryCount;
    private int dispatchedCount;
    private int droppedCount;

    public TtsProsodyScheduler(VerbosityProfile verbosity, double minStaggerMs) {
        this.verbosity = verbosity;
        this.minStaggerMs = Math.max(minStaggerMs, IPADOS_MIN_STAGGER_MS);
    }

    private static double clamp(double v, double lo, double hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    public static ProsodyEnvelope computeProsody(SpeechMood mood, double userRateScale) {
        double scale = clamp(userRateScale > 0.0 ? userRateScale : 1.0, 0.70, 1.40);
        double r = 1.0, p = 1.0, v = 1.0, pre = 0.0, post = 120.0;
        switch (mood) {
            case STORYBOOK -> { r = 0.92; p = 0.98; v = 0.96; pre = 80.0; post = 220.0; }
            case NAVIGATION -> { r = 1.08; p = 1.02; v = 1.00; pre = 0.0; post = 90.0; }
            case LANDMARK -> { r = 0.98; p = 1.05; v = 1.00; pre = 40.0; post = 160.0; }
            case URGENT -> { r = 1.18; p = 1.12; v = 1.00; pre = 0.0; post = 60.0; }
            case CELEBRATION -> { r = 1.04; p = 1.14; v = 1.00; pre = 50.0; post = 180.0; }
            case NEUTRAL -> {}
        }
        return new ProsodyEnvelope(clamp(r * scale, 0.75, 1.35), clamp(p, 0.85, 1.20), clamp(v, 0.20, 1.00), pre, post);
    }

    public static UtteranceTiming estimateTiming(String text, double rate) {
        if (text == null || text.isEmpty()) {
            return new UtteranceTiming(0, 0, 0, 0.0, 0.0, 0.0);
        }
        boolean inWord = false;
        int words = 0, clauses = 0, sentences = 0;
        double pauseMs = 0.0;
        for (int i = 0; i < text.length(); i++) {
            char c = text.charAt(i);
            if (Character.isLetterOrDigit(c) || c == '\'') {
                if (!inWord) { words++; inWord = true; }
            } else {
                inWord = false;
                if (c == ',') { clauses++; pauseMs += 140.0; }
                else if (c == ';' || c == ':') { clauses++; pauseMs += 220.0; }
                else if (c == '.' || c == '!' || c == '?') { sentences++; pauseMs += 340.0; }
            }
        }
        double clampedRate = clamp(rate > 0.0 ? rate : 1.0, 0.50, 2.00);
        double speechMs = words * ((60000.0 / BASE_WPM) / clampedRate);
        double scaledPause = pauseMs / Math.sqrt(clampedRate);
        return new UtteranceTiming(words, clauses, sentences, speechMs, scaledPause, speechMs + scaledPause);
    }

    public static boolean passesVerbosity(VerbosityProfile verbosity, int priority) {
        return switch (verbosity) {
            case CONCISE -> priority >= 3;
            case BALANCED -> priority >= 2;
            case DETAILED -> true;
        };
    }

    public boolean canDispatch(double nowMs, boolean isUrgent) {
        if (isUrgent) return (nowMs - lastSpeakMs) >= (0.5 * minStaggerMs);
        if (state == SchedulerState.SPEAKING || nowMs < cooldownUntilMs) return false;
        return (nowMs - lastSpeakMs) >= minStaggerMs;
    }

    public double dispatch(double nowMs, double estimatedMs, boolean isUrgent) {
        if (!canDispatch(nowMs, isUrgent)) {
            double wait = Math.max((lastSpeakMs + minStaggerMs) - nowMs, cooldownUntilMs - nowMs);
            return wait > 0.0 ? wait : minStaggerMs;
        }
        state = SchedulerState.SPEAKING;
        lastSpeakMs = nowMs;
        cooldownUntilMs = nowMs + (estimatedMs > 0.0 ? estimatedMs : 250.0) + minStaggerMs;
        retryCount = 0;
        dispatchedCount++;
        return 0.0;
    }

    public void onComplete(double nowMs) {
        state = SchedulerState.COOLDOWN;
        cooldownUntilMs = nowMs + minStaggerMs;
        retryCount = 0;
    }

    public double onStall(double nowMs) {
        if (retryCount >= MAX_RETRIES) {
            state = SchedulerState.IDLE;
            retryCount = 0;
            droppedCount++;
            cooldownUntilMs = nowMs + minStaggerMs;
            return -1.0;
        }
        double backoff = minStaggerMs * (1 << retryCount);
        retryCount++;
        state = SchedulerState.BACKOFF;
        cooldownUntilMs = nowMs + backoff;
        return backoff;
    }

    public VerbosityProfile getVerbosity() { return verbosity; }
    public int getDispatchedCount() { return dispatchedCount; }
    public int getDroppedCount() { return droppedCount; }
}

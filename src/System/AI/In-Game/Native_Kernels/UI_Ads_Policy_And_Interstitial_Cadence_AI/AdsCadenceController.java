// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — UI Ads Policy & Interstitial Cadence AI (Java)

package com.poodlerideadventure.ai.ads;

public final class AdsCadenceController {
    public static final int LEVEL_INTERVAL = 8;
    public static final double SKIP_UNLOCK_SEC = 30.0;
    public static final double AUTO_CONTINUE_SEC = 120.0;
    public static final int REVIVE_ZONE_ID = 13;
    public static final double WCAG_AA_RATIO = 4.5;

    public enum AdSessionState { IDLE, LOCKED_PLAY, SKIPPABLE, COMPLETED }
    public enum AdTriggerKind { NONE, INITIAL_RIDE, LEVEL_8_STEP, REVIVE_ZONE_13 }
    public record Rgb8(int r, int g, int b) {}
    public record InkChoice(Rgb8 ink, double ratio) {}

    private AdSessionState state = AdSessionState.IDLE;
    private AdTriggerKind trigger = AdTriggerKind.NONE;
    private double elapsedSec;
    private boolean skipUnlocked;
    private boolean gameplayAudioMuted;
    private int completedCount;
    private int skippedCount;
    private int reviveZ13Uses;

    public static boolean shouldTriggerLevelBreak(int fromLevel, int toLevel) {
        return fromLevel > 0 && toLevel == fromLevel + 1 && (fromLevel % LEVEL_INTERVAL) == 0;
    }

    public boolean canReviveZone13(int zoneId, int maxRevives) {
        return zoneId == REVIVE_ZONE_ID && reviveZ13Uses < Math.max(1, maxRevives);
    }

    public boolean begin(AdTriggerKind trig) {
        if (trig == AdTriggerKind.NONE) return false;
        state = AdSessionState.LOCKED_PLAY;
        trigger = trig;
        elapsedSec = 0.0;
        skipUnlocked = false;
        gameplayAudioMuted = true;
        if (trig == AdTriggerKind.REVIVE_ZONE_13) reviveZ13Uses++;
        return true;
    }

    public boolean tick(double dtSec) {
        if (dtSec < 0.0 || (state != AdSessionState.LOCKED_PLAY && state != AdSessionState.SKIPPABLE)) {
            return false;
        }
        elapsedSec += dtSec;
        if (elapsedSec >= SKIP_UNLOCK_SEC) {
            skipUnlocked = true;
            state = AdSessionState.SKIPPABLE;
        }
        if (elapsedSec >= AUTO_CONTINUE_SEC) {
            state = AdSessionState.COMPLETED;
            gameplayAudioMuted = false;
            completedCount++;
            return true;
        }
        return false;
    }

    public boolean requestSkip() {
        if (state != AdSessionState.SKIPPABLE || !skipUnlocked) return false;
        state = AdSessionState.COMPLETED;
        gameplayAudioMuted = false;
        skippedCount++;
        completedCount++;
        return true;
    }

    private static double linearize(int ch) {
        double c = Math.max(0, Math.min(255, ch)) / 255.0;
        return c <= 0.03928 ? (c / 12.92) : Math.pow((c + 0.055) / 1.055, 2.4);
    }

    public static double relativeLuminance(Rgb8 c) {
        return 0.2126 * linearize(c.r()) + 0.7152 * linearize(c.g()) + 0.0722 * linearize(c.b());
    }

    public static double contrastRatio(Rgb8 a, Rgb8 b) {
        double la = relativeLuminance(a);
        double lb = relativeLuminance(b);
        return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
    }

    public static InkChoice chooseAccessibleInk(Rgb8 bg) {
        Rgb8 white = new Rgb8(255, 255, 255);
        Rgb8 dark = new Rgb8(16, 18, 22);
        double rw = contrastRatio(bg, white);
        double rd = contrastRatio(bg, dark);
        return rw >= rd ? new InkChoice(white, rw) : new InkChoice(dark, rd);
    }

    public AdSessionState getState() { return state; }
    public boolean isGameplayAudioMuted() { return gameplayAudioMuted; }
    public int getCompletedCount() { return completedCount; }
    public int getSkippedCount() { return skippedCount; }
    public AdTriggerKind getTrigger() { return trigger; }
}

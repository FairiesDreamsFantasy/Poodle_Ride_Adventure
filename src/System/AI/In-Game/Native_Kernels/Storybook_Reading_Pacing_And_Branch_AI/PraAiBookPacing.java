// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Storybook Reading Pacing & Branch AI (Java)

package com.poodlerideadventure.systemai.storybookpacing;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public final class PraAiBookPacing {

    public static final int NIGHT_START_HOUR = 16;
    public static final int NIGHT_END_HOUR = 3;

    private PraAiBookPacing() {}

    public enum BookTheme { WHITE, CREAM, NIGHT }

    public record ThemeSpec(
        BookTheme theme,
        int bgRgb,
        int fgRgb,
        double contrastRatio,
        double blueLightReductionPct,
        boolean autoNightEnforced,
        boolean wcagAaaPass
    ) {}

    public record StoryBranch(
        int branchId,
        int fromPage,
        int toPage,
        long requiredFlags,
        long forbiddenFlags,
        long grantFlags
    ) {}

    public static final class StoryProgress {
        public int currentPage;
        public int wordsRead;
        public long storyFlags;
        public long bookmarkHash;

        public StoryProgress(int currentPage, int wordsRead, long storyFlags) {
            this.currentPage = currentPage;
            this.wordsRead = wordsRead;
            this.storyFlags = storyFlags;
            this.bookmarkHash = computeBookmarkHash(currentPage, wordsRead, storyFlags);
        }
    }

    public record PacingReport(
        double estimatedReadSec,
        double ttsCursorRatio,
        boolean pageTurnReady,
        double recommendedLineHeight
    ) {}

    private static double linearizeChannel(int c) {
        double s = c / 255.0;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }

    private static long fnvMix(long h, long v) {
        return (h ^ v) * 1099511628211L;
    }

    public static boolean isNightWellnessHour(int localHour24) {
        int h = Math.floorMod(localHour24, 24);
        return h >= NIGHT_START_HOUR || h < NIGHT_END_HOUR;
    }

    public static double relativeLuminance(int rgb) {
        int r = (rgb >> 16) & 0xFF;
        int g = (rgb >> 8) & 0xFF;
        int b = rgb & 0xFF;
        return 0.2126 * linearizeChannel(r) + 0.7152 * linearizeChannel(g) + 0.0722 * linearizeChannel(b);
    }

    public static double contrastRatio(int fgRgb, int bgRgb) {
        double l1 = relativeLuminance(fgRgb);
        double l2 = relativeLuminance(bgRgb);
        return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    public static ThemeSpec resolveTheme(BookTheme userPref, int localHour24) {
        boolean night = isNightWellnessHour(localHour24);
        BookTheme active = night ? BookTheme.NIGHT : userPref;
        int bg, fg;
        double blueRed;
        switch (active) {
            case WHITE -> { bg = 0xFFFFFF; fg = 0x1A1A1A; blueRed = 0.0; }
            case CREAM -> { bg = 0xFDF6E3; fg = 0x2B2118; blueRed = 24.0; }
            default -> { bg = 0x121016; fg = 0xF3E6C8; blueRed = 78.0; }
        }
        double cr = contrastRatio(fg, bg);
        return new ThemeSpec(active, bg, fg, cr, blueRed, night, cr >= 7.0);
    }

    public static PacingReport estimatePacing(int wordCount, int sentenceCount, double wpm, double elapsedSec, double fontScale) {
        double safeWpm = Math.max(60.0, Math.min(400.0, wpm));
        double safeElapsed = Math.max(0.0, elapsedSec);
        double safeScale = Math.max(0.75, Math.min(2.5, fontScale));
        double baseSec = (wordCount / safeWpm) * 60.0 + sentenceCount * 0.35;
        if (baseSec < 1.0 && wordCount > 0) baseSec = 1.0;
        double ratio = baseSec <= 1e-6 ? 1.0 : Math.min(1.0, safeElapsed / baseSec);
        double lh = Math.max(1.50, 1.55 + 0.12 * (safeScale - 1.0));
        return new PacingReport(baseSec, ratio, ratio >= 0.85, lh);
    }

    public static boolean isBranchUnlocked(StoryBranch branch, int currentPage, long storyFlags) {
        return branch.fromPage() == currentPage
            && (storyFlags & branch.requiredFlags()) == branch.requiredFlags()
            && (storyFlags & branch.forbiddenFlags()) == 0L;
    }

    public static boolean applyBranch(StoryProgress progress, StoryBranch branch) {
        if (!isBranchUnlocked(branch, progress.currentPage, progress.storyFlags)) return false;
        progress.currentPage = branch.toPage();
        progress.storyFlags |= branch.grantFlags();
        progress.bookmarkHash = computeBookmarkHash(progress.currentPage, progress.wordsRead, progress.storyFlags);
        return true;
    }

    public static boolean detectCycle(List<StoryBranch> branches, int startPage) {
        Map<Integer, List<Integer>> adj = new HashMap<>();
        for (StoryBranch b : branches) {
            adj.computeIfAbsent(b.fromPage(), k -> new ArrayList<>()).add(b.toPage());
        }
        Map<Integer, Integer> state = new HashMap<>();
        return dfsCycle(startPage, adj, state);
    }

    private static boolean dfsCycle(int u, Map<Integer, List<Integer>> adj, Map<Integer, Integer> state) {
        state.put(u, 1);
        for (int v : adj.getOrDefault(u, List.of())) {
            int st = state.getOrDefault(v, 0);
            if (st == 1) return true;
            if (st == 0 && dfsCycle(v, adj, state)) return true;
        }
        state.put(u, 2);
        return false;
    }

    public static long computeBookmarkHash(int currentPage, int wordsRead, long storyFlags) {
        long h = -3750763034362895579L;
        h = fnvMix(h, Integer.toUnsignedLong(currentPage));
        h = fnvMix(h, Integer.toUnsignedLong(wordsRead));
        h = fnvMix(h, storyFlags);
        h = fnvMix(h, 0x505241424F4F4BL);
        return h;
    }

    public static boolean verifyBookmark(StoryProgress progress) {
        return progress.bookmarkHash == computeBookmarkHash(progress.currentPage, progress.wordsRead, progress.storyFlags);
    }
}

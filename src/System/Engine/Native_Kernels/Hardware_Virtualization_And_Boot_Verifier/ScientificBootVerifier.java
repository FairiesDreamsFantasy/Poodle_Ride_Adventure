// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.boot;

import java.util.Optional;

/**
 * Scientific boot verifier, iPadOS RAM guard, and Zero-Fallback character disambiguator.
 */
public final class ScientificBootVerifier {
    public static final int BARK_MODERN_BOW = 1;
    public static final int BARK_CLASSIC_A = 2;
    public static final int BARK_BABYLONIAN_NOISE = 9;

    public record DisambiguationRecord(
        int characterId, int barkRoute, int gallopPeriodMs,
        double pettingGain, boolean usesCraftedJump, boolean headStabilityLocked) {}

    public static Optional<DisambiguationRecord> disambiguate(int id) {
        return switch (id) {
            case 1, 2, 3 -> Optional.of(new DisambiguationRecord(id, BARK_MODERN_BOW, 400, 1.040, true, true));
            case 4 -> Optional.of(new DisambiguationRecord(4, BARK_MODERN_BOW, 300, 1.050, true, true));
            case 5 -> Optional.of(new DisambiguationRecord(5, BARK_CLASSIC_A, 400, 1.040, true, true));
            case 90, 91 -> Optional.of(new DisambiguationRecord(id, BARK_BABYLONIAN_NOISE, 0, 0.0, false, false));
            default -> Optional.empty();
        };
    }

    public static double estimateCanvasRamMb(double wPx, double hPx, double dpr, int buffers) {
        if (wPx <= 0 || hPx <= 0 || dpr <= 0 || buffers <= 0) return 0.0;
        return (wPx * dpr * hPx * dpr * 4.0 * buffers) / (1024.0 * 1024.0);
    }
}

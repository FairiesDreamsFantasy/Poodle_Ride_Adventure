// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.storybook;

/**
 * WCAG 2.1 contrast verifier and Storybook theme resolver (White, Cream, Night 16:00-03:00).
 */
public final class StorybookContrastAuditor {
    private StorybookContrastAuditor() {}

    public static double srgbToLinear(int ch) {
        double s = Math.max(0, Math.min(255, ch)) / 255.0;
        return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }

    public static double relativeLuminance(int r, int g, int b) {
        return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
    }

    public static double contrastRatio(int r1, int g1, int b1, int r2, int g2, int b2) {
        double l1 = relativeLuminance(r1, g1, b1);
        double l2 = relativeLuminance(r2, g2, b2);
        double hi = Math.max(l1, l2), lo = Math.min(l1, l2);
        return (hi + 0.05) / (lo + 0.05);
    }
}

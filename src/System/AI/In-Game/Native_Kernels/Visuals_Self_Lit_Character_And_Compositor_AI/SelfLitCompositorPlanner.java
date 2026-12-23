// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals Self-Lit Character & Compositor AI (Java)

package com.poodlerideadventure.ai.compositor;

public final class SelfLitCompositorPlanner {
    public static final double SELF_LIT_BRIGHTNESS = 1.0;

    public enum LightingMode { DAY, EVENING, NIGHT, DARK_ROOM }
    public enum RenderStage { WORLD_BASE, AMBIENT_SHADING, SELF_LIT_ACTORS }
    public record RgbGain(double r, double g, double b) {}

    public record CompositorPassPlan(
        RenderStage stage0, RenderStage stage1, RenderStage stage2,
        double worldAmbientAlpha, double characterBrightness, double characterAmbientTint,
        RgbGain worldTint, RgbGain blueLightFilter, int pixelBlockSize,
        double scanlineAlpha, boolean nightWellnessActive
    ) {}

    public static boolean isWellnessHour(int hour24) {
        int h = Math.floorMod(hour24, 24);
        return h >= 16 || h <= 3;
    }

    public static RgbGain blueLightGains(int hour24, boolean wellnessEnabled) {
        return (wellnessEnabled && isWellnessHour(hour24))
            ? new RgbGain(1.0, 0.92, 0.74)
            : new RgbGain(1.0, 1.0, 1.0);
    }

    public static CompositorPassPlan buildPlan(LightingMode mode, int hour24, boolean wellnessEnabled, boolean retroMode, double dpr) {
        double alpha;
        RgbGain tint;
        switch (mode) {
            case EVENING -> { alpha = 0.24; tint = new RgbGain(1.00, 0.86, 0.74); }
            case NIGHT -> { alpha = 0.56; tint = new RgbGain(0.62, 0.68, 0.84); }
            case DARK_ROOM -> { alpha = 0.72; tint = new RgbGain(0.55, 0.56, 0.64); }
            default -> { alpha = 0.0; tint = new RgbGain(1.0, 1.0, 1.0); }
        }
        double safeDpr = Math.max(1.0, dpr);
        int blk = retroMode ? Math.max(2, (int) Math.round(2.0 * safeDpr)) : 1;
        double scan = retroMode ? 0.09 : 0.0;
        return new CompositorPassPlan(
            RenderStage.WORLD_BASE, RenderStage.AMBIENT_SHADING, RenderStage.SELF_LIT_ACTORS,
            alpha, SELF_LIT_BRIGHTNESS, 0.0, tint,
            blueLightGains(hour24, wellnessEnabled), blk, scan,
            wellnessEnabled && isWellnessHour(hour24)
        );
    }

    public static boolean verifySelfLitInvariant(CompositorPassPlan plan) {
        return plan.stage0() == RenderStage.WORLD_BASE
            && plan.stage1() == RenderStage.AMBIENT_SHADING
            && plan.stage2() == RenderStage.SELF_LIT_ACTORS
            && Math.abs(plan.characterBrightness() - SELF_LIT_BRIGHTNESS) <= 1e-6
            && Math.abs(plan.characterAmbientTint()) <= 1e-6;
    }
}

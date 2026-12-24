// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Visuals LOD & VRAM Budget AI (Java)

package com.poodlerideadventure.ai.vram;

public final class VramLodGovernor {
    public static final int IPAD_MAX_W = 1200;
    public static final int IPAD_MAX_H = 800;
    public static final double IPAD_MAX_DPR = 1.0;
    public static final double DEFAULT_TARGET_MS = 16.6666667;
    public static final long DEFAULT_CAP_BYTES = 48L * 1024L * 1024L;

    public enum LodTier { ULTRA, HIGH, MEDIUM, ECO }
    public record CanvasClampResult(int backingW, int backingH, double effectiveDpr, long rgba8Bytes) {}

    private LodTier tier = LodTier.HIGH;
    private final double targetMs;
    private final long capBytes;
    private long usedBytes;
    private double qualityScale = 1.0;
    private double integralErr;
    private double prevErr;
    private int downStreak;
    private int upStreak;

    public VramLodGovernor(long capBytes, double targetFrameMs) {
        this.capBytes = capBytes > 0L ? capBytes : DEFAULT_CAP_BYTES;
        this.targetMs = targetFrameMs > 4.0 ? targetFrameMs : DEFAULT_TARGET_MS;
    }

    private static double clamp(double v, double lo, double hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    public static long estimateSurfaceBytes(int w, int h, boolean withMipmaps) {
        long base = (long) Math.max(0, w) * Math.max(0, h) * 4L;
        return withMipmaps ? ((base * 4L) / 3L) : base;
    }

    public static CanvasClampResult clampCanvas(int cssW, int cssH, double deviceDpr, boolean isIPadOSSafari) {
        double dpr = deviceDpr > 0.5 ? deviceDpr : 1.0;
        double effDpr = Math.min(dpr, isIPadOSSafari ? IPAD_MAX_DPR : 2.0);
        double rawW = (cssW > 0 ? cssW : 320) * effDpr;
        double rawH = (cssH > 0 ? cssH : 240) * effDpr;
        double capW = isIPadOSSafari ? IPAD_MAX_W : 2560.0;
        double capH = isIPadOSSafari ? IPAD_MAX_H : 1440.0;

        if (rawW > capW || rawH > capH) {
            double s = Math.min(capW / rawW, capH / rawH);
            rawW *= s;
            rawH *= s;
        }
        int bw = (int) clamp(Math.round(rawW), 160.0, capW);
        int bh = (int) clamp(Math.round(rawH), 120.0, capH);
        return new CanvasClampResult(bw, bh, effDpr, estimateSurfaceBytes(bw, bh, false));
    }

    public boolean allocateSurface(long bytes) {
        if (usedBytes + bytes > capBytes) return false;
        usedBytes += bytes;
        return true;
    }

    public void releaseSurface(long bytes) {
        usedBytes = Math.max(0L, usedBytes - bytes);
    }

    public double stepFrame(double frameMs) {
        double clamped = clamp(frameMs, 2.0, 200.0);
        double err = (targetMs - clamped) / targetMs;
        integralErr = clamp(integralErr + err, -8.0, 8.0);
        double deriv = err - prevErr;
        prevErr = err;
        qualityScale = clamp(qualityScale + 0.035 * err + 0.008 * integralErr + 0.015 * deriv, 0.50, 1.00);

        double pressure = (double) usedBytes / capBytes;
        if (clamped > targetMs * 1.18 || pressure > 0.85) {
            downStreak++;
            upStreak = 0;
            if (downStreak >= 12 && tier.ordinal() < LodTier.ECO.ordinal()) {
                tier = LodTier.values()[tier.ordinal() + 1];
                downStreak = 0;
            }
        } else if (clamped < targetMs * 0.84 && pressure < 0.65) {
            upStreak++;
            downStreak = 0;
            if (upStreak >= 45 && tier.ordinal() > LodTier.ULTRA.ordinal()) {
                tier = LodTier.values()[tier.ordinal() - 1];
                upStreak = 0;
            }
        } else {
            downStreak = 0;
            upStreak = 0;
        }
        return qualityScale;
    }

    public LodTier getTier() { return tier; }
    public long getUsedBytes() { return usedBytes; }
}

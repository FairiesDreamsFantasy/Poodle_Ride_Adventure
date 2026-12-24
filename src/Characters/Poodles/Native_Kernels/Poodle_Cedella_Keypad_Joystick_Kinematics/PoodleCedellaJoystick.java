// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.input;

public final class PoodleCedellaJoystick {
    public static final double ROT_DEG_PER_SEC = 180.0;
    public static final double OCTANT_DEG = 45.0;

    public enum CompassOctant { N, NE, E, SE, S, SW, W, NW }
    public record StepResult(double nextX, double nextY, double nextHeadingDeg, boolean octantCrossed, CompassOctant octant, boolean bypassedGridSnap) {}

    private double posX;
    private double posY;
    private double headingDeg;
    private CompassOctant lastAnnouncedOctant;

    public PoodleCedellaJoystick(double x, double y, double headingDeg) {
        this.posX = x;
        this.posY = y;
        this.headingDeg = wrapDeg(headingDeg);
        this.lastAnnouncedOctant = octantOf(this.headingDeg);
    }

    public static double wrapDeg(double deg) {
        double w = deg % 360.0;
        return w < 0.0 ? w + 360.0 : w;
    }

    public static CompassOctant octantOf(double deg) {
        int idx = ((int) Math.floor(wrapDeg(deg + 22.5) / OCTANT_DEG)) & 7;
        return CompassOctant.values()[idx];
    }

    public StepResult stepNumpad(int digitsMask, double speedUps, double dtS) {
        if (dtS <= 0.0) return new StepResult(posX, posY, headingDeg, false, lastAnnouncedOctant, true);
        double dt = Math.min(0.1, dtS);
        double rot = ((digitsMask & (1 << 4)) != 0 ? -1.0 : 0.0) + ((digitsMask & (1 << 6)) != 0 ? 1.0 : 0.0);
        headingDeg = wrapDeg(headingDeg + rot * ROT_DEG_PER_SEC * dt);
        CompassOctant oct = octantOf(headingDeg);
        boolean crossed = oct != lastAnnouncedOctant;
        lastAnnouncedOctant = oct;
        double fwd = ((digitsMask & (1 << 8)) != 0 ? 1.0 : 0.0) - ((digitsMask & (1 << 2)) != 0 ? 1.0 : 0.0);
        double strafe = 0.0;
        final double d = 0.7071067811865475;
        if ((digitsMask & (1 << 7)) != 0) { fwd += d; strafe -= d; }
        if ((digitsMask & (1 << 9)) != 0) { fwd += d; strafe += d; }
        if ((digitsMask & (1 << 1)) != 0) { fwd -= d; strafe -= d; }
        if ((digitsMask & (1 << 3)) != 0) { fwd -= d; strafe += d; }
        double mag = Math.hypot(fwd, strafe);
        if (mag > 1.0) { fwd /= mag; strafe /= mag; }
        double rad = Math.toRadians(headingDeg);
        posX += (fwd * Math.sin(rad) + strafe * Math.cos(rad)) * speedUps * dt;
        posY += (fwd * Math.cos(rad) - strafe * Math.sin(rad)) * speedUps * dt;
        return new StepResult(posX, posY, headingDeg, crossed, oct, true);
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodleride.characters.poodles.navigation;

public final class PoodleTeaRoomClearance {
    public static final double DOOR_MIN_FT = 30.0;
    public static final double DOOR_MAX_FT = 40.0;
    public static final double CORRIDOR_Y_FT = 200.0;
    public static final double CORRIDOR_HALF_FT = 18.0;

    public enum TeaDoor { NONE, EAST, SOUTH }
    public record TeaTable(double centerXFt, double centerYFt, double halfWFt, double halfHFt) {}
    public record TeaDoorway(TeaDoor door, double minXFt, double maxXFt, double minYFt, double maxYFt, double thresholdSpanFt) {}

    private PoodleTeaRoomClearance() {}

    public static double circleAabbClearance(double px, double py, double radius, TeaTable t) {
        double cx = Math.max(t.centerXFt - t.halfWFt, Math.min(px, t.centerXFt + t.halfWFt));
        double cy = Math.max(t.centerYFt - t.halfHFt, Math.min(py, t.centerYFt + t.halfHFt));
        return Math.hypot(px - cx, py - cy) - Math.max(0.5, radius);
    }

    public static boolean tableRespectsCorridor(TeaTable t, double poodleRadiusFt) {
        return circleAabbClearance(t.centerXFt, CORRIDOR_Y_FT, Math.max(1.0, poodleRadiusFt), t) >= 0.5 * CORRIDOR_HALF_FT;
    }

    public static boolean doorwayValid(TeaDoorway d) {
        return d.door != TeaDoor.NONE && d.thresholdSpanFt >= DOOR_MIN_FT && d.thresholdSpanFt <= DOOR_MAX_FT && d.maxXFt > d.minXFt && d.maxYFt > d.minYFt;
    }
}

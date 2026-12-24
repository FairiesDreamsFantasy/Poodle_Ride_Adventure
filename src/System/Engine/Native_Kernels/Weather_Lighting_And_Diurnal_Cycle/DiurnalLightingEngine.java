// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.environment;

/**
 * Solar ephemeris, Storybook 16:00-03:00 blue-light wellness Night Mode, and fog attenuation.
 */
public final class DiurnalLightingEngine {
    private static final double DEG2RAD = Math.PI / 180.0;
    private static final double RAD2DEG = 180.0 / Math.PI;

    private DiurnalLightingEngine() {}

    public static boolean isStorybookNightMode(int hour24, int minute) {
        if (hour24 < 0 || hour24 > 23 || minute < 0 || minute > 59) return false;
        return hour24 >= 16 || hour24 < 3 || (hour24 == 3 && minute == 0);
    }

    public static double solarElevationDeg(int dayOfYear, double localSolarHour, double latitudeDeg) {
        int d = Math.max(1, Math.min(366, dayOfYear));
        double lat = Math.max(-89.9, Math.min(89.9, latitudeDeg));
        double decl = 23.44 * Math.sin(DEG2RAD * (360.0 / 365.0) * (284 + d));
        double ha = 15.0 * (localSolarHour - 12.0);
        double latR = lat * DEG2RAD, decR = decl * DEG2RAD, haR = ha * DEG2RAD;
        double sinEl = Math.max(-1.0, Math.min(1.0,
            Math.sin(latR) * Math.sin(decR) + Math.cos(latR) * Math.cos(decR) * Math.cos(haR)));
        return Math.asin(sinEl) * RAD2DEG;
    }

    public static double fogVisibilityFactor(double distanceFt, double densityPerFt, boolean squaredExp) {
        if (distanceFt <= 0.0 || densityPerFt <= 0.0) return 1.0;
        double x = distanceFt * densityPerFt;
        return squaredExp ? Math.exp(-(x * x)) : Math.exp(-x);
    }
}

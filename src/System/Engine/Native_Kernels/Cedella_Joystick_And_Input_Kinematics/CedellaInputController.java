// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.input;

/**
 * Cedella Keyboard Layout emulated joystick (180 deg/sec smooth rotation, 45-deg
 * directional announcements, non-snapping motion) and UI-mode input gate.
 */
public final class CedellaInputController {
    public static final double SMOOTH_ROT_DEG_PER_SEC = 180.0;
    public static final double DISCRETE_SNAP_DEG = 45.0;
    public static final int CTX_GAMEPLAY = 0;
    public static final int CTX_STORYBOOK_UI = 1;
    public static final int CTX_INVENTORY_UI = 2;

    private double headingDeg;
    private int lastSector;
    private boolean keyboardConnected;
    private boolean gamepadConnected;
    private int context = CTX_GAMEPLAY;

    public CedellaInputController(double initialHeadingDeg) {
        this.headingDeg = wrapDeg(initialHeadingDeg);
        this.lastSector = sectorFromDeg(this.headingDeg);
    }

    public static double wrapDeg(double deg) {
        double r = deg % 360.0;
        return r < 0.0 ? r + 360.0 : r;
    }

    public static int sectorFromDeg(double deg) {
        return ((int) Math.floor((wrapDeg(deg) + 22.5) / 45.0)) % 8;
    }

    public void setHardwarePresence(boolean keyboard, boolean gamepad) {
        this.keyboardConnected = keyboard;
        this.gamepadConnected = gamepad;
    }

    public boolean isTouchDeckVisible() {
        return !keyboardConnected && !gamepadConnected;
    }

    public void setContext(int ctx) {
        this.context = ctx;
    }

    public boolean stepSmoothRotation(boolean num4Left, boolean num6Right, double dtSec) {
        if (context != CTX_GAMEPLAY) return false;
        double dir = (num6Right ? 1.0 : 0.0) - (num4Left ? 1.0 : 0.0);
        if (dir != 0.0) {
            headingDeg = wrapDeg(headingDeg + dir * SMOOTH_ROT_DEG_PER_SEC * dtSec);
        }
        int sec = sectorFromDeg(headingDeg);
        boolean changed = sec != lastSector;
        lastSector = sec;
        return changed;
    }

    public double getHeadingDeg() { return headingDeg; }
    public int getLastSector() { return lastSector; }
}

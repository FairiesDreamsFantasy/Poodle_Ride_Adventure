// SPDX-License-Identifier: GPL-3.0-or-later
package com.fairiesdreams.pra.poodles.dymond;

public final class DymondDaisyStorybook {
    public static final double YELLOW_UNDERTONE_WEIGHT = 0.1000;
    public static final double PETTING_GAIN = 1.040;
    public static final double WARM_BARK_HZ = 590.0;
    public static final int DYMOND_POODLE_ID = 3;

    public enum Zone {
        WANDAS_WARP_HOUSE,
        DECISION_ZONE,
        STORYBOOK_COURSE
    }

    private int currentPoodleId;
    private int savedPriorPoodleId;
    private boolean autoSwitched;
    private Zone zone = Zone.WANDAS_WARP_HOUSE;

    public DymondDaisyStorybook(int initialPoodleId) {
        this.currentPoodleId = initialPoodleId;
        this.savedPriorPoodleId = initialPoodleId;
    }

    public static double[] blendYellowUndertone(double pr, double pg, double pb) {
        double yr = srgbToLinear(248.0 / 255.0);
        double yg = srgbToLinear(224.0 / 255.0);
        double yb = srgbToLinear(140.0 / 255.0);
        double w = YELLOW_UNDERTONE_WEIGHT;
        return new double[]{
            linearToSrgb((1.0 - w) * srgbToLinear(pr) + w * yr),
            linearToSrgb((1.0 - w) * srgbToLinear(pg) + w * yg),
            linearToSrgb((1.0 - w) * srgbToLinear(pb) + w * yb)
        };
    }

    private static double srgbToLinear(double c) {
        double x = Math.max(0.0, Math.min(1.0, c));
        return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4);
    }

    private static double linearToSrgb(double l) {
        double x = Math.max(0.0, Math.min(1.0, l));
        return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1.0 / 2.4) - 0.055;
    }

    public void transition(Zone target) {
        if (target == Zone.DECISION_ZONE) {
            zone = Zone.DECISION_ZONE;
            return;
        }
        if (target == Zone.STORYBOOK_COURSE) {
            if (!autoSwitched && currentPoodleId != DYMOND_POODLE_ID) {
                savedPriorPoodleId = currentPoodleId;
                currentPoodleId = DYMOND_POODLE_ID;
                autoSwitched = true;
            }
            zone = Zone.STORYBOOK_COURSE;
            return;
        }
        if (target == Zone.WANDAS_WARP_HOUSE) {
            if (autoSwitched) {
                currentPoodleId = savedPriorPoodleId;
                autoSwitched = false;
            }
            zone = Zone.WANDAS_WARP_HOUSE;
        }
    }

    public int getCurrentPoodleId() { return currentPoodleId; }
    public Zone getZone() { return zone; }
}

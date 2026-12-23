// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Topology, Portals & Story Book State Kernel (Java 17)

package com.poodlerideadventure.system.engine.nativekernels.topology;

public final class WorldTopology {
    public static final int STARTING_LEVEL = 0;
    public static final double SKY_RAMP_WIDTH_FT = 19.5;
    public static final int DYMOND_DAISY_ID = 2;

    public enum WorldArea {
        RASTA_MANOR_FOYER, PORTER_MANOR_FOYER, TEA_ROOM, DISHWASHER_ROOM,
        RUGGED_PLAY_FIELD, SIMULATED_GARDEN, WANDAS_WARP_HOUSE,
        STORYBOOK_DECISION_ZONE, STORYBOOK_COURSE, PIXEL_GARDEN_GALLOP
    }

    public enum StorybookTheme { WHITE, CREAM, NIGHT }

    public record TarcistZone(double centerXFt, double centerYFt, double widthFt, double depthFt) {
        public boolean isValid() { return Math.abs(widthFt - SKY_RAMP_WIDTH_FT) <= 1e-6 && depthFt > 0.0; }
        public boolean contains(double xFt, double yFt) {
            return isValid() && xFt >= centerXFt - widthFt * 0.5 && xFt <= centerXFt + widthFt * 0.5
                && yFt >= centerYFt - depthFt * 0.5 && yFt <= centerYFt + depthFt * 0.5;
        }
    }

    public static boolean isStorybookNightHour(int hour24) {
        int h = Math.floorMod(hour24, 24);
        return h >= 16 || h < 3;
    }

    public static StorybookTheme resolveStorybookTheme(int hour24, StorybookTheme dayTheme) {
        if (isStorybookNightHour(hour24)) return StorybookTheme.NIGHT;
        return dayTheme == StorybookTheme.CREAM ? StorybookTheme.CREAM : StorybookTheme.WHITE;
    }

    public static final class PortalSession {
        private WorldArea currentArea = WorldArea.RASTA_MANOR_FOYER;
        private int activePoodleId;
        private int savedPriorPoodleId = -1;
        private boolean autoSwitched = false;

        public PortalSession(int initialPoodleId) { this.activePoodleId = initialPoodleId; }
        public WorldArea getCurrentArea() { return currentArea; }
        public int getActivePoodleId() { return activePoodleId; }

        public void transitionArea(WorldArea target) {
            WorldArea prev = currentArea;
            if (target == WorldArea.STORYBOOK_DECISION_ZONE) { currentArea = target; return; }
            if (target == WorldArea.STORYBOOK_COURSE) {
                if (!autoSwitched && activePoodleId != DYMOND_DAISY_ID) {
                    savedPriorPoodleId = activePoodleId;
                    activePoodleId = DYMOND_DAISY_ID;
                    autoSwitched = true;
                }
                currentArea = target;
                return;
            }
            if (target == WorldArea.WANDAS_WARP_HOUSE &&
                (prev == WorldArea.STORYBOOK_COURSE || prev == WorldArea.STORYBOOK_DECISION_ZONE)) {
                if (autoSwitched && savedPriorPoodleId >= 0) activePoodleId = savedPriorPoodleId;
                savedPriorPoodleId = -1;
                autoSwitched = false;
            }
            currentArea = target;
        }
    }
}

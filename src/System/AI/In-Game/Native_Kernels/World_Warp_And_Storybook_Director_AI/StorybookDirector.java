// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Warp & Storybook Director AI (Java)

package com.poodlerideadventure.ai.storybook;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Queue;

public final class StorybookDirector {
    public static final double SKY_RAMP_WIDTH_FT = 19.5;
    public static final int NIGHT_START_HOUR = 16;
    public static final int NIGHT_END_HOUR = 3;

    public enum WorldZone {
        RASTA_MANOR_L0,
        WANDAS_WARP_HOUSE,
        STORYBOOK_DECISION_ZONE,
        STORYBOOK_COURSE,
        PORTER_MANOR,
        SKY_RAMP_FOYER,
        DYNAMIC_ARENA
    }

    public enum PoodleId {
        ABIGAY, ANNINNE_AMELIA, DYMOND, ABIGAIL, CLASSIC_A, CLASSIC_AA
    }

    public enum StorybookTheme {
        WHITE, CREAM, NIGHT
    }

    private WorldZone currentZone = WorldZone.RASTA_MANOR_L0;
    private PoodleId activePoodle;
    private PoodleId savedPreCoursePoodle;
    private int transitionCount;
    private final boolean levelZeroVerified = true;

    public StorybookDirector(PoodleId initialPoodle) {
        this.activePoodle = initialPoodle;
    }

    public boolean verifyLevelZeroStart() {
        return transitionCount == 0 ? currentZone == WorldZone.RASTA_MANOR_L0 : levelZeroVerified;
    }

    public static boolean validateSkyRampWidth(double widthFt) {
        return Math.abs(widthFt - SKY_RAMP_WIDTH_FT) <= 1e-6;
    }

    public void transitionTo(WorldZone targetZone) {
        WorldZone prev = currentZone;
        if (targetZone == WorldZone.STORYBOOK_DECISION_ZONE) {
            currentZone = targetZone;
        } else if (targetZone == WorldZone.STORYBOOK_COURSE) {
            if (savedPreCoursePoodle == null) {
                savedPreCoursePoodle = activePoodle;
            }
            activePoodle = PoodleId.DYMOND;
            currentZone = targetZone;
        } else if (targetZone == WorldZone.WANDAS_WARP_HOUSE &&
                   (prev == WorldZone.STORYBOOK_COURSE || prev == WorldZone.STORYBOOK_DECISION_ZONE)) {
            if (savedPreCoursePoodle != null) {
                activePoodle = savedPreCoursePoodle;
                savedPreCoursePoodle = null;
            }
            currentZone = targetZone;
        } else {
            currentZone = targetZone;
        }
        transitionCount++;
    }

    public static boolean isNightWellnessHour(int hour24) {
        int h = Math.floorMod(hour24, 24);
        return h >= NIGHT_START_HOUR || h <= NIGHT_END_HOUR;
    }

    public static StorybookTheme resolveTheme(StorybookTheme preferred, int hour24, boolean respectWellnessAuto) {
        return (respectWellnessAuto && isNightWellnessHour(hour24)) ? StorybookTheme.NIGHT : preferred;
    }

    public WorldZone getCurrentZone() { return currentZone; }
    public PoodleId getActivePoodle() { return activePoodle; }

    public record WarpEdge(int fromNode, int toNode, boolean unlocked) {}

    public static final class WarpReachabilityGraph {
        private final int nodeCount;
        private final List<WarpEdge> edges = new ArrayList<>();

        public WarpReachabilityGraph(int nodeCount) {
            this.nodeCount = nodeCount;
        }

        public boolean addEdge(int fromNode, int toNode, boolean unlocked) {
            if (fromNode < 0 || fromNode >= nodeCount || toNode < 0 || toNode >= nodeCount) {
                return false;
            }
            edges.add(new WarpEdge(fromNode, toNode, unlocked));
            return true;
        }

        public int shortestHops(int src, int dst) {
            if (src < 0 || src >= nodeCount || dst < 0 || dst >= nodeCount) return -1;
            if (src == dst) return 0;
            int[] dist = new int[nodeCount];
            Arrays.fill(dist, -1);
            Queue<Integer> q = new ArrayDeque<>();
            dist[src] = 0;
            q.add(src);
            while (!q.isEmpty()) {
                int u = q.poll();
                for (WarpEdge e : edges) {
                    if (e.unlocked() && e.fromNode() == u && dist[e.toNode()] < 0) {
                        dist[e.toNode()] = dist[u] + 1;
                        if (e.toNode() == dst) return dist[e.toNode()];
                        q.add(e.toNode());
                    }
                }
            }
            return -1;
        }
    }
}

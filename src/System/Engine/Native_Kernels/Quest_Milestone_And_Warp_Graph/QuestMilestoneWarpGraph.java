// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.warpgraph;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

public final class QuestMilestoneWarpGraph {
    public static final int AREA_COUNT = 12;
    public static final int DYMOND_POODLE_ID = 2;

    public static final int RASTA_MANOR_FOYER = 0;
    public static final int DISHWASHER_ROOM = 1;
    public static final int TEA_ROOM = 2;
    public static final int LOBBY_ELEVATOR = 3;
    public static final int SKY_RAMP = 4;
    public static final int PORTER_MANOR_FOYER = 5;
    public static final int RUGGED_PLAY_FIELD = 6;
    public static final int SIMULATED_GARDEN = 7;
    public static final int WANDAS_WARP_HOUSE = 8;
    public static final int STORYBOOK_DECISION_ZONE = 9;
    public static final int STORYBOOK_COURSE = 10;
    public static final int UPPER_TAPESTRY_GALLERY = 11;

    public record StorybookRideState(
        int currentArea,
        int activePoodleId,
        int savedReturnPoodleId,
        boolean autoSwitchedToDymond
    ) {}

    public record MilestoneRule(
        int bit,
        long requiredMask,
        int rewardCoins
    ) {}

    public record MilestoneSummary(
        int completedCount,
        int unlockableCount,
        long unlockableMask,
        double completionRatio
    ) {}

    private QuestMilestoneWarpGraph() {}

    public static int officialStartArea() {
        return RASTA_MANOR_FOYER;
    }

    public static int adjacencyMask(int area) {
        return switch (area) {
            case RASTA_MANOR_FOYER -> (1 << DISHWASHER_ROOM) | (1 << TEA_ROOM)
                | (1 << LOBBY_ELEVATOR) | (1 << SKY_RAMP) | (1 << PORTER_MANOR_FOYER);
            case DISHWASHER_ROOM -> (1 << RASTA_MANOR_FOYER);
            case TEA_ROOM -> (1 << RASTA_MANOR_FOYER) | (1 << SIMULATED_GARDEN);
            case LOBBY_ELEVATOR -> (1 << RASTA_MANOR_FOYER) | (1 << UPPER_TAPESTRY_GALLERY);
            case SKY_RAMP -> (1 << RASTA_MANOR_FOYER) | (1 << WANDAS_WARP_HOUSE);
            case PORTER_MANOR_FOYER -> (1 << RASTA_MANOR_FOYER) | (1 << RUGGED_PLAY_FIELD) | (1 << SIMULATED_GARDEN);
            case RUGGED_PLAY_FIELD -> (1 << PORTER_MANOR_FOYER) | (1 << SIMULATED_GARDEN);
            case SIMULATED_GARDEN -> (1 << PORTER_MANOR_FOYER) | (1 << RUGGED_PLAY_FIELD) | (1 << TEA_ROOM);
            case WANDAS_WARP_HOUSE -> (1 << SKY_RAMP) | (1 << STORYBOOK_DECISION_ZONE);
            case STORYBOOK_DECISION_ZONE -> (1 << WANDAS_WARP_HOUSE) | (1 << STORYBOOK_COURSE);
            case STORYBOOK_COURSE -> (1 << STORYBOOK_DECISION_ZONE) | (1 << WANDAS_WARP_HOUSE);
            case UPPER_TAPESTRY_GALLERY -> (1 << LOBBY_ELEVATOR);
            default -> 0;
        };
    }

    public static List<Integer> shortestPath(int start, int goal, long unlockedMask) {
        long mask = unlockedMask | 1L;
        if (start < 0 || start >= AREA_COUNT || goal < 0 || goal >= AREA_COUNT) {
            return List.of();
        }
        if (((mask >>> start) & 1L) == 0L || ((mask >>> goal) & 1L) == 0L) {
            return List.of();
        }
        if (start == goal) {
            return List.of(start);
        }

        int[] parent = new int[AREA_COUNT];
        Arrays.fill(parent, -1);
        boolean[] visited = new boolean[AREA_COUNT];
        ArrayDeque<Integer> queue = new ArrayDeque<>();
        queue.add(start);
        visited[start] = true;

        boolean found = false;
        while (!queue.isEmpty()) {
            int u = queue.poll();
            if (u == goal) {
                found = true;
                break;
            }
            int adj = adjacencyMask(u);
            for (int v = 0; v < AREA_COUNT; v++) {
                if (((adj >>> v) & 1) != 0 && !visited[v] && (((mask >>> v) & 1L) != 0L)) {
                    visited[v] = true;
                    parent[v] = u;
                    queue.add(v);
                }
            }
        }
        if (!found) {
            return List.of();
        }

        List<Integer> path = new ArrayList<>();
        for (int cur = goal; cur >= 0; cur = parent[cur]) {
            path.add(cur);
        }
        Collections.reverse(path);
        return path;
    }

    public static StorybookRideState applyTransition(StorybookRideState state, int targetArea) {
        int prev = state.currentArea();
        if (targetArea == STORYBOOK_DECISION_ZONE) {
            return new StorybookRideState(targetArea, state.activePoodleId(), state.savedReturnPoodleId(), state.autoSwitchedToDymond());
        }
        if (prev == STORYBOOK_DECISION_ZONE && targetArea == STORYBOOK_COURSE) {
            int saved = state.autoSwitchedToDymond() ? state.savedReturnPoodleId() : state.activePoodleId();
            return new StorybookRideState(targetArea, DYMOND_POODLE_ID, saved, true);
        }
        if ((prev == STORYBOOK_COURSE || prev == STORYBOOK_DECISION_ZONE) && targetArea == WANDAS_WARP_HOUSE) {
            if (state.autoSwitchedToDymond()) {
                return new StorybookRideState(targetArea, state.savedReturnPoodleId(), state.savedReturnPoodleId(), false);
            }
        }
        return new StorybookRideState(targetArea, state.activePoodleId(), state.savedReturnPoodleId(), state.autoSwitchedToDymond());
    }

    public static MilestoneSummary evaluateMilestones(long completedMask, List<MilestoneRule> rules) {
        if (rules == null || rules.isEmpty()) {
            return new MilestoneSummary(0, 0, 0L, 0.0);
        }
        int completed = 0;
        int unlockable = 0;
        long unlockMask = 0L;
        for (MilestoneRule r : rules) {
            if (r.bit() < 0 || r.bit() >= 64) continue;
            long bitMask = 1L << r.bit();
            if ((completedMask & bitMask) != 0L) {
                completed++;
            } else if ((completedMask & r.requiredMask()) == r.requiredMask()) {
                unlockable++;
                unlockMask |= bitMask;
            }
        }
        return new MilestoneSummary(completed, unlockable, unlockMask, (double) completed / rules.size());
    }
}

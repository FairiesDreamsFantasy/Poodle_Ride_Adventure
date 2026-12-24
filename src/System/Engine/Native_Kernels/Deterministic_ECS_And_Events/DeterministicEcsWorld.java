// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.engine.ecs;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;

/**
 * Deterministic generational-index ECS registry and FIFO event bus.
 */
public final class DeterministicEcsWorld {
    public static final int MAX_ENTITIES = 256;
    public static final int INVALID_HANDLE = -1;
    public static final long COMP_TRANSFORM = 1L << 0;
    public static final long COMP_VELOCITY = 1L << 1;
    public static final long COMP_POODLE = 1L << 2;
    public static final long COMP_RIDER = 1L << 3;
    public static final long COMP_HEAD_STABLE = 1L << 8;

    private final int[] generations = new int[MAX_ENTITIES];
    private final boolean[] alive = new boolean[MAX_ENTITIES];
    private final long[] masks = new long[MAX_ENTITIES];
    private final double[] localX = new double[MAX_ENTITIES];
    private final double[] localY = new double[MAX_ENTITIES];
    private final double[] localZ = new double[MAX_ENTITIES];
    private final double[] localYaw = new double[MAX_ENTITIES];
    private final double[] worldX = new double[MAX_ENTITIES];
    private final double[] worldY = new double[MAX_ENTITIES];
    private final double[] worldZ = new double[MAX_ENTITIES];
    private final double[] worldYaw = new double[MAX_ENTITIES];
    private final int[] parent = new int[MAX_ENTITIES];
    private final Deque<Integer> freeList = new ArrayDeque<>(MAX_ENTITIES);

    public DeterministicEcsWorld() {
        for (int i = MAX_ENTITIES - 1; i >= 0; i--) {
            generations[i] = 1;
            parent[i] = INVALID_HANDLE;
            freeList.push(i);
        }
    }

    public static int makeHandle(int index, int gen) {
        return ((gen & 0xFFFF) << 16) | (index & 0xFFFF);
    }

    public static int handleIndex(int handle) {
        return handle & 0xFFFF;
    }

    public static int handleGen(int handle) {
        return (handle >>> 16) & 0xFFFF;
    }

    public boolean isAlive(int handle) {
        if (handle == INVALID_HANDLE) return false;
        int idx = handleIndex(handle);
        return idx < MAX_ENTITIES && alive[idx] && generations[idx] == handleGen(handle);
    }

    public int spawn(long initialMask) {
        if (freeList.isEmpty()) return INVALID_HANDLE;
        int idx = freeList.pop();
        alive[idx] = true;
        masks[idx] = initialMask;
        localX[idx] = localY[idx] = localZ[idx] = localYaw[idx] = 0.0;
        parent[idx] = INVALID_HANDLE;
        return makeHandle(idx, generations[idx]);
    }

    public boolean destroy(int handle) {
        if (!isAlive(handle)) return false;
        int idx = handleIndex(handle);
        alive[idx] = false;
        masks[idx] = 0L;
        generations[idx] = ((generations[idx] + 1) & 0xFFFF);
        if (generations[idx] == 0) generations[idx] = 1;
        freeList.push(idx);
        for (int i = 0; i < MAX_ENTITIES; i++) {
            if (alive[i] && parent[i] == handle) parent[i] = INVALID_HANDLE;
        }
        return true;
    }

    public boolean setLocalTransform(int handle, double x, double y, double z, double yaw) {
        if (!isAlive(handle)) return false;
        int idx = handleIndex(handle);
        localX[idx] = x;
        localY[idx] = y;
        localZ[idx] = z;
        localYaw[idx] = yaw;
        return true;
    }

    public void propagateTransforms() {
        boolean[] resolved = new boolean[MAX_ENTITIES];
        for (int i = 0; i < MAX_ENTITIES; i++) {
            if (alive[i] && (masks[i] & COMP_TRANSFORM) != 0L) {
                resolve(i, resolved, 0);
            }
        }
    }

    private void resolve(int idx, boolean[] resolved, int depth) {
        if (resolved[idx] || depth > 16) return;
        int p = parent[idx];
        if (p == INVALID_HANDLE || !isAlive(p)) {
            worldX[idx] = localX[idx];
            worldY[idx] = localY[idx];
            worldZ[idx] = localZ[idx];
            worldYaw[idx] = localYaw[idx];
        } else {
            int pidx = handleIndex(p);
            resolve(pidx, resolved, depth + 1);
            double c = Math.cos(worldYaw[pidx]);
            double s = Math.sin(worldYaw[pidx]);
            worldX[idx] = worldX[pidx] + localX[idx] * c - localY[idx] * s;
            worldY[idx] = worldY[pidx] + localX[idx] * s + localY[idx] * c;
            worldZ[idx] = worldZ[pidx] + localZ[idx];
            worldYaw[idx] = worldYaw[pidx] + localYaw[idx];
        }
        resolved[idx] = true;
    }

    public List<Integer> query(long requiredMask, long excludedMask) {
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < MAX_ENTITIES; i++) {
            if (alive[i] && (masks[i] & requiredMask) == requiredMask && (masks[i] & excludedMask) == 0L) {
                out.add(makeHandle(i, generations[i]));
            }
        }
        return out;
    }
}

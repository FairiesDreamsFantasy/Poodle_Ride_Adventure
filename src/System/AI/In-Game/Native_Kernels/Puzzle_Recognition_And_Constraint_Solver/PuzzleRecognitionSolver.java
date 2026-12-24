// SPDX-License-Identifier: GPL-3.0-or-later
package com.poodlerideadventure.ai.puzzlesolver;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

public final class PuzzleRecognitionSolver {
    public static final int MAX_VARS = 16;

    public enum RhythmClass { UNKNOWN, STD_A_GALLOP_400MS, STD_AA_GALLOP_300MS, NYHABINGHI_SLOW }
    public enum CspRelation { NOT_EQUAL, LESS_THAN, ADJACENT }

    public record CspEdge(int varA, int varB, CspRelation relation) {}
    public record CspResult(boolean solvable, int iterations, int prunedValues, int[] assignment) {}
    public record SwitchEvaluation(boolean complete, int remainingSwitches, double progressRatio) {}

    private final int varCount;
    private final int[] domains;
    private final List<CspEdge> edges = new ArrayList<>();

    public PuzzleRecognitionSolver(int varCount, int initialDomainMask) {
        this.varCount = Math.max(0, Math.min(MAX_VARS, varCount));
        this.domains = new int[this.varCount];
        Arrays.fill(this.domains, initialDomainMask & 0xFFFF);
    }

    public boolean addEdge(int varA, int varB, CspRelation rel) {
        if (varA < 0 || varA >= varCount || varB < 0 || varB >= varCount || varA == varB) return false;
        edges.add(new CspEdge(varA, varB, rel));
        return true;
    }

    private static boolean relOk(int a, int b, CspRelation rel) {
        return switch (rel) {
            case NOT_EQUAL -> a != b;
            case LESS_THAN -> a < b;
            case ADJACENT -> Math.abs(a - b) == 1;
        };
    }

    private static int reviseDomain(int[] doms, int idxA, int domB, CspRelation rel, boolean reversed, int[] prunedAcc) {
        int orig = doms[idxA];
        int kept = 0;
        for (int va = 0; va < 16; va++) {
            if (((orig >>> va) & 1) == 0) continue;
            boolean ok = false;
            for (int vb = 0; vb < 16; vb++) {
                if (((domB >>> vb) & 1) == 0) continue;
                if (reversed ? relOk(vb, va, rel) : relOk(va, vb, rel)) {
                    ok = true;
                    break;
                }
            }
            if (ok) kept |= (1 << va);
            else prunedAcc[0]++;
        }
        doms[idxA] = kept;
        return kept != orig ? 1 : 0;
    }

    private boolean runAc3(int[] doms, int[] stats) {
        boolean changed = true;
        while (changed && stats[0] < 256) {
            changed = false;
            stats[0]++;
            int[] prunedTmp = {0};
            for (CspEdge e : edges) {
                if (reviseDomain(doms, e.varA(), doms[e.varB()], e.relation(), false, prunedTmp) != 0) {
                    changed = true;
                    if (doms[e.varA()] == 0) { stats[1] += prunedTmp[0]; return false; }
                }
                if (reviseDomain(doms, e.varB(), doms[e.varA()], e.relation(), true, prunedTmp) != 0) {
                    changed = true;
                    if (doms[e.varB()] == 0) { stats[1] += prunedTmp[0]; return false; }
                }
            }
            stats[1] += prunedTmp[0];
        }
        return true;
    }

    private boolean backtrack(int[] doms, int[] assignment, int[] stats, int depth) {
        if (depth > MAX_VARS || !runAc3(doms, stats)) return false;
        int bestVar = -1;
        int bestSz = 99;
        for (int i = 0; i < varCount; i++) {
            int sz = Integer.bitCount(doms[i]);
            if (sz == 0) return false;
            if (sz > 1 && sz < bestSz) {
                bestSz = sz;
                bestVar = i;
            }
        }
        if (bestVar < 0) {
            for (int i = 0; i < varCount; i++) assignment[i] = Integer.numberOfTrailingZeros(doms[i]);
            return true;
        }
        int d = doms[bestVar];
        for (int v = 0; v < 16; v++) {
            if (((d >>> v) & 1) == 0) continue;
            int[] branch = doms.clone();
            branch[bestVar] = 1 << v;
            if (backtrack(branch, assignment, stats, depth + 1)) return true;
        }
        return false;
    }

    public CspResult solve() {
        int[] assignment = new int[varCount];
        Arrays.fill(assignment, -1);
        int[] stats = {0, 0};
        boolean ok = varCount > 0 && backtrack(domains.clone(), assignment, stats, 0);
        return new CspResult(ok, stats[0], stats[1], assignment);
    }

    public static int gridTransformD4(int mask, int op) {
        int out = 0;
        int mode = op & 7;
        for (int r = 0; r < 4; r++) {
            for (int c = 0; c < 4; c++) {
                if (((mask >>> (r * 4 + c)) & 1) == 0) continue;
                int nr = r, nc = c;
                switch (mode) {
                    case 1 -> { nr = c; nc = 3 - r; }
                    case 2 -> { nr = 3 - r; nc = 3 - c; }
                    case 3 -> { nr = 3 - c; nc = r; }
                    case 4 -> nc = 3 - c;
                    case 5 -> nr = 3 - r;
                    case 6 -> { nr = c; nc = r; }
                    case 7 -> { nr = 3 - c; nc = 3 - r; }
                    default -> {}
                }
                out |= (1 << (nr * 4 + nc));
            }
        }
        return out;
    }

    public static int gridCanonicalD4(int mask) {
        int best = 0xFFFF;
        for (int op = 0; op < 8; op++) best = Math.min(best, gridTransformD4(mask, op));
        return best;
    }

    public static RhythmClass classifyRhythm(double[] intervalsMs, double tolRatio) {
        if (intervalsMs == null || intervalsMs.length < 3) return RhythmClass.UNKNOWN;
        double tol = Double.isFinite(tolRatio) && tolRatio > 0.0 && tolRatio < 0.5 ? tolRatio : 0.15;
        double sum = 0.0;
        for (double ms : intervalsMs) {
            if (!Double.isFinite(ms) || ms <= 0.0) return RhythmClass.UNKNOWN;
            sum += ms;
        }
        double avg = sum / intervalsMs.length;
        if (Math.abs(avg - 400.0) <= 400.0 * tol) return RhythmClass.STD_A_GALLOP_400MS;
        if (Math.abs(avg - 300.0) <= 300.0 * tol) return RhythmClass.STD_AA_GALLOP_300MS;
        if (avg >= 550.0 && avg <= 1250.0) return RhythmClass.NYHABINGHI_SLOW;
        return RhythmClass.UNKNOWN;
    }

    public static SwitchEvaluation evaluateSwitches(long currentMask, long targetMask) {
        int total = Long.bitCount(targetMask);
        if (total == 0) return new SwitchEvaluation(true, 0, 1.0);
        int done = Long.bitCount(currentMask & targetMask);
        int rem = total - done;
        return new SwitchEvaluation(rem == 0, rem, (double) done / total);
    }
}

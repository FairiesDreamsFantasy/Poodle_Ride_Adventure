// SPDX-License-Identifier: GPL-3.0-or-later
using System;
using System.Collections.Generic;
using System.Numerics;

namespace PoodleRideAdventure.System.AI.PuzzleSolver
{
    public enum RhythmClass : byte
    {
        Unknown = 0,
        StdAGallop400Ms = 1,
        StdAAGallop300Ms = 2,
        NyhabinghiSlow = 3
    }

    public enum CspRelation : byte
    {
        NotEqual = 0,
        LessThan = 1,
        Adjacent = 2
    }

    public readonly record struct CspEdge(byte VarA, byte VarB, CspRelation Relation);
    public readonly record struct CspResult(bool Solvable, uint Iterations, uint PrunedValues, int[] Assignment);
    public readonly record struct SwitchEvaluation(bool Complete, uint RemainingSwitches, double ProgressRatio);

    public sealed class PuzzleConstraintSolver
    {
        private readonly int _varCount;
        private readonly ushort[] _domains;
        private readonly List<CspEdge> _edges = new();

        public PuzzleConstraintSolver(int varCount, ushort initialDomain)
        {
            _varCount = Math.Clamp(varCount, 0, 16);
            _domains = new ushort[_varCount];
            Array.Fill(_domains, initialDomain);
        }

        public bool AddEdge(byte varA, byte varB, CspRelation rel)
        {
            if (varA >= _varCount || varB >= _varCount || varA == varB) return false;
            _edges.Add(new CspEdge(varA, varB, rel));
            return true;
        }

        private static bool RelOk(int a, int b, CspRelation rel) => rel switch
        {
            CspRelation.NotEqual => a != b,
            CspRelation.LessThan => a < b,
            CspRelation.Adjacent => Math.Abs(a - b) == 1,
            _ => a != b
        };

        private static bool Revise(ref ushort domA, ushort domB, CspRelation rel, bool reversed, ref uint pruned)
        {
            ushort orig = domA;
            ushort kept = 0;
            for (int va = 0; va < 16; va++)
            {
                if (((orig >> va) & 1) == 0) continue;
                bool ok = false;
                for (int vb = 0; vb < 16; vb++)
                {
                    if (((domB >> vb) & 1) == 0) continue;
                    if (reversed ? RelOk(vb, va, rel) : RelOk(va, vb, rel))
                    {
                        ok = true;
                        break;
                    }
                }
                if (ok) kept |= (ushort)(1 << va);
                else pruned++;
            }
            domA = kept;
            return kept != orig;
        }

        private bool RunAc3(ushort[] doms, ref uint iterations, ref uint pruned)
        {
            bool changed = true;
            while (changed && iterations < 256)
            {
                changed = false;
                iterations++;
                foreach (var e in _edges)
                {
                    if (Revise(ref doms[e.VarA], doms[e.VarB], e.Relation, false, ref pruned))
                    {
                        changed = true;
                        if (doms[e.VarA] == 0) return false;
                    }
                    if (Revise(ref doms[e.VarB], doms[e.VarA], e.Relation, true, ref pruned))
                    {
                        changed = true;
                        if (doms[e.VarB] == 0) return false;
                    }
                }
            }
            return true;
        }

        private bool Backtrack(ushort[] doms, int[] assignment, ref uint iterations, ref uint pruned, int depth)
        {
            if (depth > 16 || !RunAc3(doms, ref iterations, ref pruned)) return false;
            int bestVar = -1;
            int bestSize = 99;
            for (int i = 0; i < _varCount; i++)
            {
                int sz = BitOperations.PopCount(doms[i]);
                if (sz == 0) return false;
                if (sz > 1 && sz < bestSize)
                {
                    bestSize = sz;
                    bestVar = i;
                }
            }
            if (bestVar < 0)
            {
                for (int i = 0; i < _varCount; i++)
                    assignment[i] = BitOperations.TrailingZeroCount(doms[i]);
                return true;
            }
            ushort d = doms[bestVar];
            for (int v = 0; v < 16; v++)
            {
                if (((d >> v) & 1) == 0) continue;
                var branch = (ushort[])doms.Clone();
                branch[bestVar] = (ushort)(1 << v);
                if (Backtrack(branch, assignment, ref iterations, ref pruned, depth + 1))
                    return true;
            }
            return false;
        }

        public CspResult Solve()
        {
            var assignment = new int[_varCount];
            Array.Fill(assignment, -1);
            uint iters = 0;
            uint pruned = 0;
            bool solvable = _varCount > 0 && Backtrack((ushort[])_domains.Clone(), assignment, ref iters, ref pruned, 0);
            return new CspResult(solvable, iters, pruned, assignment);
        }

        public static ushort GridTransformD4(ushort mask, byte op)
        {
            ushort result = 0;
            int mode = op & 7;
            for (int r = 0; r < 4; r++)
            {
                for (int c = 0; c < 4; c++)
                {
                    if (((mask >> (r * 4 + c)) & 1) == 0) continue;
                    (int nr, int nc) = mode switch
                    {
                        0 => (r, c),
                        1 => (c, 3 - r),
                        2 => (3 - r, 3 - c),
                        3 => (3 - c, r),
                        4 => (r, 3 - c),
                        5 => (3 - r, c),
                        6 => (c, r),
                        _ => (3 - c, 3 - r)
                    };
                    result |= (ushort)(1 << (nr * 4 + nc));
                }
            }
            return result;
        }

        public static ushort GridCanonicalD4(ushort mask)
        {
            ushort best = ushort.MaxValue;
            for (byte op = 0; op < 8; op++)
                best = Math.Min(best, GridTransformD4(mask, op));
            return best;
        }

        public static bool GridD4Equivalent(ushort a, ushort b) =>
            GridCanonicalD4(a) == GridCanonicalD4(b);

        public static RhythmClass ClassifyRhythm(ReadOnlySpan<double> intervalsMs, double tolRatio = 0.15)
        {
            if (intervalsMs.Length < 3) return RhythmClass.Unknown;
            double tol = double.IsFinite(tolRatio) && tolRatio > 0.0 && tolRatio < 0.5 ? tolRatio : 0.15;
            double sum = 0.0;
            foreach (double ms in intervalsMs)
            {
                if (!double.IsFinite(ms) || ms <= 0.0) return RhythmClass.Unknown;
                sum += ms;
            }
            double avg = sum / intervalsMs.Length;
            if (Math.Abs(avg - 400.0) <= 400.0 * tol) return RhythmClass.StdAGallop400Ms;
            if (Math.Abs(avg - 300.0) <= 300.0 * tol) return RhythmClass.StdAAGallop300Ms;
            if (avg >= 550.0 && avg <= 1250.0) return RhythmClass.NyhabinghiSlow;
            return RhythmClass.Unknown;
        }

        public static SwitchEvaluation EvaluateSwitches(ulong currentMask, ulong targetMask)
        {
            uint total = (uint)BitOperations.PopCount(targetMask);
            if (total == 0) return new SwitchEvaluation(true, 0, 1.0);
            uint done = (uint)BitOperations.PopCount(currentMask & targetMask);
            uint rem = total - done;
            return new SwitchEvaluation(rem == 0, rem, (double)done / total);
        }
    }
}

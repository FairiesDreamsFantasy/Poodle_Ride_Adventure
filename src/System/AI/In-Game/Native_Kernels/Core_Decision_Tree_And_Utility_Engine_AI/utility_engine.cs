// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (C# 12)

using System;
using System.Collections.Generic;

namespace PoodleRideAdventure.System.AI.Utility
{
    public enum CurveKind : byte
    {
        Linear = 0,
        Polynomial = 1,
        Logistic = 2,
        Exponential = 3,
        Bell = 4
    }

    public readonly record struct ResponseCurve(
        CurveKind Kind,
        double Slope,
        double Exponent,
        double ShiftX,
        double ShiftY,
        bool Invert = false)
    {
        public double Evaluate(double normX)
        {
            double x = Math.Clamp(normX, 0.0, 1.0);
            double y = Kind switch
            {
                CurveKind.Linear => (Slope * (x - ShiftX)) + ShiftY,
                CurveKind.Polynomial => (Slope * Math.Pow(Math.Max(0.0, x - ShiftX), Exponent > 0.0 ? Exponent : 1.0)) + ShiftY,
                CurveKind.Logistic => EvalLogistic(x),
                CurveKind.Exponential => Math.Exp(-(Slope > 0.0 ? Slope : 2.0) * Math.Max(0.0, x - ShiftX)) + ShiftY,
                CurveKind.Bell => EvalBell(x),
                _ => x
            };
            y = Math.Clamp(y, 0.0, 1.0);
            return Invert ? (1.0 - y) : y;
        }

        private double EvalLogistic(double x)
        {
            double k = Math.Abs(Slope) > 1e-6 ? Slope : 8.0;
            double arg = -k * (x - ShiftX);
            if (arg > 40.0) return 0.0;
            if (arg < -40.0) return 1.0;
            return (1.0 / (1.0 + Math.Exp(arg))) + ShiftY;
        }

        private double EvalBell(double x)
        {
            double sigma = Slope > 1e-4 ? Slope : 0.2;
            double d = (x - ShiftX) / sigma;
            return Math.Exp(-0.5 * d * d) + ShiftY;
        }
    }

    public readonly record struct Consideration(
        uint BlackboardKey,
        double MinInput,
        double MaxInput,
        double Weight,
        ResponseCurve Curve);

    public sealed class UtilityAction
    {
        public uint ActionId { get; init; }
        public double BasePriority { get; init; } = 1.0;
        public double HysteresisBonus { get; init; }
        public List<Consideration> Considerations { get; } = new();
    }

    public sealed class Blackboard
    {
        private readonly double[] _values = new double[64];
        private readonly bool[] _present = new bool[64];
        public uint ActiveActionId { get; set; }
        public ulong Tick { get; set; }

        public void Set(uint key, double value)
        {
            if (key < 64U)
            {
                _values[key] = value;
                _present[key] = true;
            }
        }

        public double Get(uint key, double fallback = 0.0) =>
            key < 64U && _present[key] ? _values[key] : fallback;
    }

    public readonly record struct DecisionResult(
        uint ChosenActionId,
        double ChosenScore,
        double RunnerUpScore,
        double ConfidenceMargin,
        bool Switched);

    public sealed class UtilityArbiter
    {
        public static double Compensate(double rawProduct, int count)
        {
            double s = Math.Clamp(rawProduct, 0.0, 1.0);
            if (count <= 1) return s;
            double modFactor = 1.0 - (1.0 / count);
            double makeup = (1.0 - s) * modFactor;
            return Math.Clamp(s + (makeup * s), 0.0, 1.0);
        }

        public double ScoreAction(UtilityAction action, Blackboard bb)
        {
            if (action.Considerations.Count == 0)
            {
                return Math.Clamp(action.BasePriority, 0.0, 1.0);
            }
            double prod = 1.0;
            foreach (var c in action.Considerations)
            {
                double raw = bb.Get(c.BlackboardKey, c.MinInput);
                double span = c.MaxInput - c.MinInput;
                double norm = Math.Abs(span) > 1e-9 ? ((raw - c.MinInput) / span) : 0.0;
                double sc = c.Curve.Evaluate(norm);
                double w = c.Weight > 0.0 ? c.Weight : 1.0;
                prod *= Math.Pow(Math.Clamp(sc, 0.0, 1.0), w);
                if (prod <= 1e-9) return 0.0;
            }
            double total = Compensate(prod, action.Considerations.Count) * (action.BasePriority > 0.0 ? action.BasePriority : 1.0);
            if (bb.ActiveActionId == action.ActionId && action.HysteresisBonus > 0.0)
            {
                total += action.HysteresisBonus;
            }
            return total;
        }

        public DecisionResult SelectAction(IReadOnlyList<UtilityAction> actions, Blackboard bb)
        {
            double best = -1.0;
            double second = -1.0;
            uint bestId = 0U;

            foreach (var act in actions)
            {
                double sc = ScoreAction(act, bb);
                if (sc > best)
                {
                    second = best;
                    best = sc;
                    bestId = act.ActionId;
                }
                else if (sc > second)
                {
                    second = sc;
                }
            }

            double chosenScore = Math.Max(0.0, best);
            double runnerScore = Math.Max(0.0, second);
            bool switched = bb.ActiveActionId != bestId;
            bb.ActiveActionId = bestId;
            bb.Tick++;

            return new DecisionResult(bestId, chosenScore, runnerScore, chosenScore - runnerScore, switched);
        }
    }

    public sealed class MarkovPredictor
    {
        private readonly double[,] _matrix;
        private readonly double[] _dist;
        private readonly int _states;

        public MarkovPredictor(int stateCount = 8)
        {
            _states = Math.Max(1, stateCount);
            _matrix = new double[_states, _states];
            _dist = new double[_states];
            for (int i = 0; i < _states; i++)
            {
                _dist[i] = 1.0 / _states;
                _matrix[i, i] = 1.0;
            }
        }

        public void SetRow(int row, ReadOnlySpan<double> probs)
        {
            if (row < 0 || row >= _states || probs.Length < _states) return;
            double sum = 0.0;
            for (int j = 0; j < _states; j++)
            {
                double p = Math.Max(0.0, probs[j]);
                _matrix[row, j] = p;
                sum += p;
            }
            if (sum > 1e-12)
            {
                for (int j = 0; j < _states; j++) _matrix[row, j] /= sum;
            }
            else
            {
                _matrix[row, row] = 1.0;
            }
        }

        public void Step(int steps = 1)
        {
            var next = new double[_states];
            for (int s = 0; s < steps; s++)
            {
                double norm = 0.0;
                for (int j = 0; j < _states; j++)
                {
                    double acc = 0.0;
                    for (int i = 0; i < _states; i++) acc += _dist[i] * _matrix[i, j];
                    next[j] = acc;
                    norm += acc;
                }
                if (norm > 1e-12)
                {
                    for (int j = 0; j < _states; j++) _dist[j] = next[j] / norm;
                }
            }
        }

        public int Argmax()
        {
            int best = 0;
            for (int i = 1; i < _states; i++)
            {
                if (_dist[i] > _dist[best]) best = i;
            }
            return best;
        }
    }

    public sealed class BayesianBeliefTracker
    {
        private readonly double[] _posterior;
        private readonly double _epsilon;

        public BayesianBeliefTracker(int hypothesisCount, double laplaceEpsilon = 1e-6)
        {
            int n = Math.Max(1, hypothesisCount);
            _posterior = new double[n];
            _epsilon = laplaceEpsilon > 0.0 ? laplaceEpsilon : 1e-6;
            for (int i = 0; i < n; i++) _posterior[i] = 1.0 / n;
        }

        public bool Update(ReadOnlySpan<double> likelihoods)
        {
            if (likelihoods.Length < _posterior.Length) return false;
            double denom = 0.0;
            var unnorm = new double[_posterior.Length];
            for (int i = 0; i < _posterior.Length; i++)
            {
                unnorm[i] = _posterior[i] * (Math.Max(0.0, likelihoods[i]) + _epsilon);
                denom += unnorm[i];
            }
            if (denom <= 1e-18) return false;
            for (int i = 0; i < _posterior.Length; i++) _posterior[i] = unnorm[i] / denom;
            return true;
        }

        public double EntropyBits()
        {
            double h = 0.0;
            foreach (double p in _posterior)
            {
                if (p > 1e-15) h -= p * Math.Log2(p);
            }
            return h;
        }

        public ReadOnlySpan<double> Posterior => _posterior;
    }
}

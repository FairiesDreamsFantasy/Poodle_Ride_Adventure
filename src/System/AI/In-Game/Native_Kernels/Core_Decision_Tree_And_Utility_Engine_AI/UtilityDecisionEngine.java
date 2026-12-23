// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (Java)

package com.poodlerideadventure.ai.utility;

import java.util.List;

public final class UtilityDecisionEngine {

    public enum CurveKind {
        LINEAR, POLYNOMIAL, LOGISTIC, EXPONENTIAL, BELL
    }

    public static double clamp01(double x) {
        return Math.max(0.0, Math.min(1.0, x));
    }

    public record ResponseCurve(
        CurveKind kind, double slope, double exponent, double shiftX, double shiftY, boolean invert
    ) {
        public double evaluate(double normX) {
            double x = clamp01(normX);
            double y;
            switch (kind) {
                case LINEAR -> y = slope * (x - shiftX) + shiftY;
                case POLYNOMIAL -> {
                    double base = Math.max(0.0, x - shiftX);
                    double expK = exponent > 0.0 ? exponent : 1.0;
                    y = slope * Math.pow(base, expK) + shiftY;
                }
                case LOGISTIC -> {
                    double k = Math.abs(slope) > 1e-6 ? slope : 8.0;
                    double arg = -k * (x - shiftX);
                    y = arg > 40.0 ? 0.0 : (arg < -40.0 ? 1.0 : (1.0 / (1.0 + Math.exp(arg))) + shiftY);
                }
                case EXPONENTIAL -> {
                    double rate = slope > 0.0 ? slope : 2.0;
                    y = Math.exp(-rate * Math.max(0.0, x - shiftX)) + shiftY;
                }
                case BELL -> {
                    double sigma = slope > 1e-4 ? slope : 0.2;
                    double d = (x - shiftX) / sigma;
                    y = Math.exp(-0.5 * d * d) + shiftY;
                }
                default -> y = x;
            }
            y = clamp01(y);
            return invert ? (1.0 - y) : y;
        }
    }

    public record Consideration(
        int blackboardKey, double minInput, double maxInput, double weight, ResponseCurve curve
    ) {}

    public record UtilityAction(
        int actionId, double basePriority, double hysteresisBonus, List<Consideration> considerations
    ) {}

    public static final class Blackboard {
        private final double[] values = new double[64];
        private final boolean[] present = new boolean[64];
        public int activeActionId;
        public long tick;

        public void set(int key, double value) {
            if (key >= 0 && key < 64) {
                values[key] = value;
                present[key] = true;
            }
        }

        public double get(int key, double fallback) {
            return (key >= 0 && key < 64 && present[key]) ? values[key] : fallback;
        }
    }

    public record DecisionResult(
        int chosenActionId, double chosenScore, double runnerUpScore, double confidenceMargin, boolean switched
    ) {}

    public static double compensate(double rawProduct, int count) {
        double s = clamp01(rawProduct);
        if (count <= 1) return s;
        double modFactor = 1.0 - (1.0 / count);
        return clamp01(s + ((1.0 - s) * modFactor * s));
    }

    public double scoreAction(UtilityAction action, Blackboard bb) {
        if (action.considerations().isEmpty()) {
            return clamp01(action.basePriority());
        }
        double prod = 1.0;
        for (Consideration c : action.considerations()) {
            double raw = bb.get(c.blackboardKey(), c.minInput());
            double span = c.maxInput() - c.minInput();
            double norm = Math.abs(span) > 1e-9 ? ((raw - c.minInput()) / span) : 0.0;
            double sc = c.curve().evaluate(norm);
            double w = c.weight() > 0.0 ? c.weight() : 1.0;
            prod *= Math.pow(clamp01(sc), w);
            if (prod <= 1e-9) return 0.0;
        }
        double total = compensate(prod, action.considerations().size())
            * (action.basePriority() > 0.0 ? action.basePriority() : 1.0);
        if (bb.activeActionId == action.actionId() && action.hysteresisBonus() > 0.0) {
            total += action.hysteresisBonus();
        }
        return total;
    }

    public DecisionResult selectAction(List<UtilityAction> actions, Blackboard bb) {
        double best = -1.0;
        double second = -1.0;
        int bestId = 0;

        for (UtilityAction act : actions) {
            double sc = scoreAction(act, bb);
            if (sc > best) {
                second = best;
                best = sc;
                bestId = act.actionId();
            } else if (sc > second) {
                second = sc;
            }
        }
        double chosen = Math.max(0.0, best);
        double runner = Math.max(0.0, second);
        boolean switched = bb.activeActionId != bestId;
        bb.activeActionId = bestId;
        bb.tick++;
        return new DecisionResult(bestId, chosen, runner, chosen - runner, switched);
    }

    public static final class MarkovPredictor {
        private final int states;
        private final double[][] matrix;
        private final double[] dist;

        public MarkovPredictor(int stateCount) {
            this.states = Math.max(1, stateCount);
            this.matrix = new double[states][states];
            this.dist = new double[states];
            for (int i = 0; i < states; i++) {
                matrix[i][i] = 1.0;
                dist[i] = 1.0 / states;
            }
        }

        public void setRow(int row, double[] probs) {
            if (row < 0 || row >= states || probs.length < states) return;
            double sum = 0.0;
            for (int j = 0; j < states; j++) {
                double p = Math.max(0.0, probs[j]);
                matrix[row][j] = p;
                sum += p;
            }
            if (sum > 1e-12) {
                for (int j = 0; j < states; j++) matrix[row][j] /= sum;
            } else {
                matrix[row][row] = 1.0;
            }
        }

        public void step(int steps) {
            double[] next = new double[states];
            for (int s = 0; s < steps; s++) {
                double norm = 0.0;
                for (int j = 0; j < states; j++) {
                    double acc = 0.0;
                    for (int i = 0; i < states; i++) acc += dist[i] * matrix[i][j];
                    next[j] = acc;
                    norm += acc;
                }
                if (norm > 1e-12) {
                    for (int j = 0; j < states; j++) dist[j] = next[j] / norm;
                }
            }
        }

        public int argmax() {
            int best = 0;
            for (int i = 1; i < states; i++) {
                if (dist[i] > dist[best]) best = i;
            }
            return best;
        }
    }

    public static final class BayesianBeliefTracker {
        private final double[] posterior;
        private final double epsilon;

        public BayesianBeliefTracker(int hypothesisCount, double laplaceEpsilon) {
            int n = Math.max(1, hypothesisCount);
            this.posterior = new double[n];
            this.epsilon = laplaceEpsilon > 0.0 ? laplaceEpsilon : 1e-6;
            for (int i = 0; i < n; i++) posterior[i] = 1.0 / n;
        }

        public boolean update(double[] likelihoods) {
            if (likelihoods.length < posterior.length) return false;
            double denom = 0.0;
            double[] unnorm = new double[posterior.length];
            for (int i = 0; i < posterior.length; i++) {
                unnorm[i] = posterior[i] * (Math.max(0.0, likelihoods[i]) + epsilon);
                denom += unnorm[i];
            }
            if (denom <= 1e-18) return false;
            for (int i = 0; i < posterior.length; i++) posterior[i] = unnorm[i] / denom;
            return true;
        }

        public double entropyBits() {
            double h = 0.0;
            for (double p : posterior) {
                if (p > 1e-15) h -= p * (Math.log(p) / Math.log(2.0));
            }
            return h;
        }
    }
}

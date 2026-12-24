// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Core Decision Tree & Utility Engine AI (Rust)

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum CurveKind {
    Linear,
    Polynomial,
    Logistic,
    Exponential,
    Bell,
}

#[derive(Debug, Clone, Copy)]
pub struct ResponseCurve {
    pub kind: CurveKind,
    pub slope: f64,
    pub exponent: f64,
    pub shift_x: f64,
    pub shift_y: f64,
    pub invert: bool,
}

impl ResponseCurve {
    pub fn evaluate(&self, norm_x: f64) -> f64 {
        let x = norm_x.clamp(0.0, 1.0);
        let raw = match self.kind {
            CurveKind::Linear => self.slope * (x - self.shift_x) + self.shift_y,
            CurveKind::Polynomial => {
                let base = (x - self.shift_x).max(0.0);
                let exp_k = if self.exponent > 0.0 { self.exponent } else { 1.0 };
                self.slope * base.powf(exp_k) + self.shift_y
            }
            CurveKind::Logistic => {
                let k = if self.slope.abs() > 1e-6 { self.slope } else { 8.0 };
                let arg = -k * (x - self.shift_x);
                if arg > 40.0 {
                    0.0
                } else if arg < -40.0 {
                    1.0
                } else {
                    (1.0 / (1.0 + arg.exp())) + self.shift_y
                }
            }
            CurveKind::Exponential => {
                let rate = if self.slope > 0.0 { self.slope } else { 2.0 };
                let dx = (x - self.shift_x).max(0.0);
                (-rate * dx).exp() + self.shift_y
            }
            CurveKind::Bell => {
                let sigma = if self.slope > 1e-4 { self.slope } else { 0.2 };
                let d = (x - self.shift_x) / sigma;
                (-0.5 * d * d).exp() + self.shift_y
            }
        };
        let clamped = raw.clamp(0.0, 1.0);
        if self.invert { 1.0 - clamped } else { clamped }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct Consideration {
    pub blackboard_key: usize,
    pub min_input: f64,
    pub max_input: f64,
    pub weight: f64,
    pub curve: ResponseCurve,
}

#[derive(Debug, Clone)]
pub struct UtilityAction {
    pub action_id: u32,
    pub base_priority: f64,
    pub hysteresis_bonus: f64,
    pub considerations: Vec<Consideration>,
}

#[derive(Debug, Clone)]
pub struct Blackboard {
    values: [f64; 64],
    present: [bool; 64],
    pub active_action_id: u32,
    pub tick: u64,
}

impl Default for Blackboard {
    fn default() -> Self {
        Self {
            values: [0.0; 64],
            present: [false; 64],
            active_action_id: 0,
            tick: 0,
        }
    }
}

impl Blackboard {
    pub fn set(&mut self, key: usize, value: f64) {
        if key < 64 {
            self.values[key] = value;
            self.present[key] = true;
        }
    }

    pub fn get(&self, key: usize, fallback: f64) -> f64 {
        if key < 64 && self.present[key] {
            self.values[key]
        } else {
            fallback
        }
    }
}

#[derive(Debug, Clone, Copy)]
pub struct DecisionResult {
    pub chosen_action_id: u32,
    pub chosen_score: f64,
    pub runner_up_score: f64,
    pub confidence_margin: f64,
    pub switched: bool,
}

pub fn compensate(raw_product: f64, n: usize) -> f64 {
    let s = raw_product.clamp(0.0, 1.0);
    if n <= 1 {
        return s;
    }
    let mod_factor = 1.0 - (1.0 / (n as f64));
    let makeup = (1.0 - s) * mod_factor;
    (s + makeup * s).clamp(0.0, 1.0)
}

pub fn score_action(action: &UtilityAction, bb: &Blackboard) -> f64 {
    if action.considerations.is_empty() {
        return action.base_priority.clamp(0.0, 1.0);
    }
    let mut prod = 1.0;
    for c in &action.considerations {
        let raw = bb.get(c.blackboard_key, c.min_input);
        let span = c.max_input - c.min_input;
        let norm = if span.abs() > 1e-9 { (raw - c.min_input) / span } else { 0.0 };
        let sc = c.curve.evaluate(norm);
        let w = if c.weight > 0.0 { c.weight } else { 1.0 };
        prod *= sc.clamp(0.0, 1.0).powf(w);
        if prod <= 1e-9 {
            return 0.0;
        }
    }
    let mut total = compensate(prod, action.considerations.len())
        * if action.base_priority > 0.0 { action.base_priority } else { 1.0 };
    if bb.active_action_id == action.action_id && action.hysteresis_bonus > 0.0 {
        total += action.hysteresis_bonus;
    }
    total
}

pub fn select_action(actions: &[UtilityAction], bb: &mut Blackboard) -> DecisionResult {
    let mut best = -1.0_f64;
    let mut second = -1.0_f64;
    let mut best_id = 0_u32;

    for act in actions {
        let sc = score_action(act, bb);
        if sc > best {
            second = best;
            best = sc;
            best_id = act.action_id;
        } else if sc > second {
            second = sc;
        }
    }

    let chosen_score = best.max(0.0);
    let runner_up_score = second.max(0.0);
    let switched = bb.active_action_id != best_id;
    bb.active_action_id = best_id;
    bb.tick += 1;

    DecisionResult {
        chosen_action_id: best_id,
        chosen_score,
        runner_up_score,
        confidence_margin: chosen_score - runner_up_score,
        switched,
    }
}

pub struct MarkovPredictor {
    states: usize,
    matrix: Vec<Vec<f64>>,
    dist: Vec<f64>,
}

impl MarkovPredictor {
    pub fn new(state_count: usize) -> Self {
        let n = state_count.max(1);
        let mut matrix = vec![vec![0.0; n]; n];
        for (i, row) in matrix.iter_mut().enumerate() {
            row[i] = 1.0;
        }
        Self {
            states: n,
            matrix,
            dist: vec![1.0 / (n as f64); n],
        }
    }

    pub fn set_row(&mut self, row: usize, probs: &[f64]) {
        if row >= self.states || probs.len() < self.states {
            return;
        }
        let mut sum = 0.0;
        for j in 0..self.states {
            let p = probs[j].max(0.0);
            self.matrix[row][j] = p;
            sum += p;
        }
        if sum > 1e-12 {
            for j in 0..self.states {
                self.matrix[row][j] /= sum;
            }
        } else {
            self.matrix[row][row] = 1.0;
        }
    }

    pub fn step(&mut self, steps: usize) {
        let mut next = vec![0.0; self.states];
        for _ in 0..steps {
            let mut norm = 0.0;
            for j in 0..self.states {
                let mut acc = 0.0;
                for i in 0..self.states {
                    acc += self.dist[i] * self.matrix[i][j];
                }
                next[j] = acc;
                norm += acc;
            }
            if norm > 1e-12 {
                for j in 0..self.states {
                    self.dist[j] = next[j] / norm;
                }
            }
        }
    }

    pub fn argmax(&self) -> usize {
        let mut best = 0;
        for i in 1..self.dist.len() {
            if self.dist[i] > self.dist[best] {
                best = i;
            }
        }
        best
    }
}

pub struct BayesianBeliefTracker {
    posterior: Vec<f64>,
    epsilon: f64,
}

impl BayesianBeliefTracker {
    pub fn new(hypothesis_count: usize, laplace_epsilon: f64) -> Self {
        let n = hypothesis_count.max(1);
        Self {
            posterior: vec![1.0 / (n as f64); n],
            epsilon: if laplace_epsilon > 0.0 { laplace_epsilon } else { 1e-6 },
        }
    }

    pub fn update(&mut self, likelihoods: &[f64]) -> bool {
        if likelihoods.len() < self.posterior.len() {
            return false;
        }
        let mut denom = 0.0;
        let mut unnorm = vec![0.0; self.posterior.len()];
        for i in 0..self.posterior.len() {
            unnorm[i] = self.posterior[i] * (likelihoods[i].max(0.0) + self.epsilon);
            denom += unnorm[i];
        }
        if denom <= 1e-18 {
            return false;
        }
        for i in 0..self.posterior.len() {
            self.posterior[i] = unnorm[i] / denom;
        }
        true
    }

    pub fn entropy_bits(&self) -> f64 {
        self.posterior
            .iter()
            .filter(|&&p| p > 1e-15)
            .map(|&p| -p * p.log2())
            .sum()
    }

    pub fn posterior(&self) -> &[f64] {
        &self.posterior
    }
}

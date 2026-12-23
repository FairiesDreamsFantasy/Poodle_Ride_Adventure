// SPDX-License-Identifier: GPL-3.0-or-later

pub const MAX_VARS: usize = 16;

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum RhythmClass {
    Unknown = 0,
    StdAGallop400Ms = 1,
    StdAAGallop300Ms = 2,
    NyhabinghiSlow = 3,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum CspRelation {
    NotEqual = 0,
    LessThan = 1,
    Adjacent = 2,
}

#[derive(Copy, Clone, Debug)]
pub struct CspEdge {
    pub var_a: usize,
    pub var_b: usize,
    pub relation: CspRelation,
}

#[derive(Clone, Debug)]
pub struct CspResult {
    pub solvable: bool,
    pub iterations: u32,
    pub pruned_values: u32,
    pub assignment: [i32; MAX_VARS],
}

#[derive(Copy, Clone, Debug)]
pub struct SwitchEvaluation {
    pub complete: bool,
    pub remaining_switches: u32,
    pub progress_ratio: f64,
}

pub struct ConstraintSolver {
    var_count: usize,
    domains: [u16; MAX_VARS],
    edges: Vec<CspEdge>,
}

fn rel_ok(a: u8, b: u8, rel: CspRelation) -> bool {
    match rel {
        CspRelation::NotEqual => a != b,
        CspRelation::LessThan => a < b,
        CspRelation::Adjacent => a.abs_diff(b) == 1,
    }
}

fn revise(dom_a: &mut u16, dom_b: u16, rel: CspRelation, reversed: bool, pruned: &mut u32) -> bool {
    let orig = *dom_a;
    let mut kept = 0u16;
    for va in 0u8..16u8 {
        if ((orig >> va) & 1) == 0 {
            continue;
        }
        let mut supported = false;
        for vb in 0u8..16u8 {
            if ((dom_b >> vb) & 1) == 0 {
                continue;
            }
            if if reversed { rel_ok(vb, va, rel) } else { rel_ok(va, vb, rel) } {
                supported = true;
                break;
            }
        }
        if supported {
            kept |= 1u16 << va;
        } else {
            *pruned += 1;
        }
    }
    *dom_a = kept;
    kept != orig
}

impl ConstraintSolver {
    pub fn new(var_count: usize, initial_domain: u16) -> Self {
        let count = var_count.min(MAX_VARS);
        let mut domains = [0u16; MAX_VARS];
        for slot in domains.iter_mut().take(count) {
            *slot = initial_domain;
        }
        Self {
            var_count: count,
            domains,
            edges: Vec::new(),
        }
    }

    pub fn add_edge(&mut self, var_a: usize, var_b: usize, relation: CspRelation) -> bool {
        if var_a >= self.var_count || var_b >= self.var_count || var_a == var_b {
            return false;
        }
        self.edges.push(CspEdge { var_a, var_b, relation });
        true
    }

    fn run_ac3(&self, doms: &mut [u16; MAX_VARS], iterations: &mut u32, pruned: &mut u32) -> bool {
        let mut changed = true;
        while changed && *iterations < 256 {
            changed = false;
            *iterations += 1;
            for e in &self.edges {
                let b_val = doms[e.var_b];
                if revise(&mut doms[e.var_a], b_val, e.relation, false, pruned) {
                    changed = true;
                    if doms[e.var_a] == 0 {
                        return false;
                    }
                }
                let a_val = doms[e.var_a];
                if revise(&mut doms[e.var_b], a_val, e.relation, true, pruned) {
                    changed = true;
                    if doms[e.var_b] == 0 {
                        return false;
                    }
                }
            }
        }
        true
    }

    fn backtrack(&self, mut doms: [u16; MAX_VARS], res: &mut CspResult, depth: usize) -> bool {
        if depth > MAX_VARS {
            return false;
        }
        let mut iters = 0u32;
        let mut pruned = 0u32;
        let ok = self.run_ac3(&mut doms, &mut iters, &mut pruned);
        res.iterations += iters;
        res.pruned_values += pruned;
        if !ok {
            return false;
        }

        let mut best_var: Option<usize> = None;
        let mut best_size = 99u32;
        for (i, &dom) in doms.iter().enumerate().take(self.var_count) {
            let sz = dom.count_ones();
            if sz == 0 {
                return false;
            }
            if sz > 1 && sz < best_size {
                best_size = sz;
                best_var = Some(i);
            }
        }

        let Some(var_idx) = best_var else {
            for (i, &dom) in doms.iter().enumerate().take(self.var_count) {
                res.assignment[i] = dom.trailing_zeros() as i32;
            }
            return true;
        };

        let d = doms[var_idx];
        for v in 0u8..16u8 {
            if ((d >> v) & 1) == 0 {
                continue;
            }
            let mut branch = doms;
            branch[var_idx] = 1u16 << v;
            if self.backtrack(branch, res, depth + 1) {
                return true;
            }
        }
        false
    }

    pub fn solve(&self) -> CspResult {
        let mut res = CspResult {
            solvable: false,
            iterations: 0,
            pruned_values: 0,
            assignment: [-1; MAX_VARS],
        };
        if self.var_count == 0 {
            return res;
        }
        res.solvable = self.backtrack(self.domains, &mut res, 0);
        res
    }
}

pub fn grid_transform_d4(mask: u16, op: u8) -> u16 {
    let mut out = 0u16;
    let mode = op & 7;
    for r in 0u8..4u8 {
        for c in 0u8..4u8 {
            if ((mask >> (r * 4 + c)) & 1) == 0 {
                continue;
            }
            let (nr, nc) = match mode {
                0 => (r, c),
                1 => (c, 3 - r),
                2 => (3 - r, 3 - c),
                3 => (3 - c, r),
                4 => (r, 3 - c),
                5 => (3 - r, c),
                6 => (c, r),
                _ => (3 - c, 3 - r),
            };
            out |= 1u16 << (nr * 4 + nc);
        }
    }
    out
}

pub fn grid_canonical_d4(mask: u16) -> u16 {
    (0u8..8u8).map(|op| grid_transform_d4(mask, op)).min().unwrap_or(mask)
}

pub fn grid_d4_equivalent(a: u16, b: u16) -> bool {
    grid_canonical_d4(a) == grid_canonical_d4(b)
}

pub fn classify_rhythm(intervals_ms: &[f64], tol_ratio: f64) -> RhythmClass {
    if intervals_ms.len() < 3 {
        return RhythmClass::Unknown;
    }
    let tol = if tol_ratio.is_finite() && tol_ratio > 0.0 && tol_ratio < 0.5 { tol_ratio } else { 0.15 };
    let mut sum = 0.0;
    for &ms in intervals_ms {
        if !ms.is_finite() || ms <= 0.0 {
            return RhythmClass::Unknown;
        }
        sum += ms;
    }
    let avg = sum / intervals_ms.len() as f64;
    if (avg - 400.0).abs() <= 400.0 * tol {
        RhythmClass::StdAGallop400Ms
    } else if (avg - 300.0).abs() <= 300.0 * tol {
        RhythmClass::StdAAGallop300Ms
    } else if (550.0..=1250.0).contains(&avg) {
        RhythmClass::NyhabinghiSlow
    } else {
        RhythmClass::Unknown
    }
}

pub fn evaluate_switches(current_mask: u64, target_mask: u64) -> SwitchEvaluation {
    let total = target_mask.count_ones();
    if total == 0 {
        return SwitchEvaluation {
            complete: true,
            remaining_switches: 0,
            progress_ratio: 1.0,
        };
    }
    let done = (current_mask & target_mask).count_ones();
    let rem = total - done;
    SwitchEvaluation {
        complete: rem == 0,
        remaining_switches: rem,
        progress_ratio: done as f64 / total as f64,
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — World Warp & Storybook Director AI (Rust)

use std::collections::VecDeque;

pub const SKY_RAMP_WIDTH_FT: f64 = 19.5;
pub const NIGHT_START_HOUR: u32 = 16;
pub const NIGHT_END_HOUR: u32 = 3;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum WorldZone {
    RastaManorL0,
    WandasWarpHouse,
    StoryBookDecisionZone,
    StoryBookCourse,
    PorterManor,
    SkyRampFoyer,
    DynamicArena,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PoodleId {
    Abigay,
    AnninneAmelia,
    Dymond,
    Abigail,
    ClassicA,
    ClassicAA,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum StorybookTheme {
    White,
    Cream,
    Night,
}

#[derive(Debug, Clone)]
pub struct StorybookDirector {
    current_zone: WorldZone,
    active_poodle: PoodleId,
    saved_pre_course: Option<PoodleId>,
    transition_count: u32,
    level_zero_verified: bool,
}

impl StorybookDirector {
    pub fn new(initial_poodle: PoodleId) -> Self {
        Self {
            current_zone: WorldZone::RastaManorL0,
            active_poodle: initial_poodle,
            saved_pre_course: None,
            transition_count: 0,
            level_zero_verified: true,
        }
    }

    pub fn verify_level_zero_start(&self) -> bool {
        if self.transition_count == 0 {
            self.current_zone == WorldZone::RastaManorL0
        } else {
            self.level_zero_verified
        }
    }

    pub fn validate_sky_ramp_width(width_ft: f64) -> bool {
        (width_ft - SKY_RAMP_WIDTH_FT).abs() <= 1e-6
    }

    pub fn transition_to(&mut self, target_zone: WorldZone) {
        let prev = self.current_zone;
        match target_zone {
            WorldZone::StoryBookDecisionZone => {
                self.current_zone = target_zone;
            }
            WorldZone::StoryBookCourse => {
                if self.saved_pre_course.is_none() {
                    self.saved_pre_course = Some(self.active_poodle);
                }
                self.active_poodle = PoodleId::Dymond;
                self.current_zone = target_zone;
            }
            WorldZone::WandasWarpHouse
                if prev == WorldZone::StoryBookCourse || prev == WorldZone::StoryBookDecisionZone =>
            {
                if let Some(prev_poodle) = self.saved_pre_course.take() {
                    self.active_poodle = prev_poodle;
                }
                self.current_zone = target_zone;
            }
            _ => {
                self.current_zone = target_zone;
            }
        }
        self.transition_count += 1;
    }

    pub fn is_night_wellness_hour(hour_24: u32) -> bool {
        let h = hour_24 % 24;
        h >= NIGHT_START_HOUR || h <= NIGHT_END_HOUR
    }

    pub fn resolve_theme(preferred: StorybookTheme, hour_24: u32, respect_wellness_auto: bool) -> StorybookTheme {
        if respect_wellness_auto && Self::is_night_wellness_hour(hour_24) {
            StorybookTheme::Night
        } else {
            preferred
        }
    }

    pub fn current_zone(&self) -> WorldZone {
        self.current_zone
    }

    pub fn active_poodle(&self) -> PoodleId {
        self.active_poodle
    }
}

#[derive(Debug, Clone, Copy)]
pub struct WarpEdge {
    pub from_node: usize,
    pub to_node: usize,
    pub unlocked: bool,
}

pub struct WarpReachabilityGraph {
    node_count: usize,
    edges: Vec<WarpEdge>,
}

impl WarpReachabilityGraph {
    pub fn new(node_count: usize) -> Self {
        Self { node_count, edges: Vec::new() }
    }

    pub fn add_edge(&mut self, from_node: usize, to_node: usize, unlocked: bool) -> bool {
        if from_node >= self.node_count || to_node >= self.node_count {
            return false;
        }
        self.edges.push(WarpEdge { from_node, to_node, unlocked });
        true
    }

    pub fn shortest_hops(&self, src: usize, dst: usize) -> Option<usize> {
        if src >= self.node_count || dst >= self.node_count {
            return None;
        }
        if src == dst {
            return Some(0);
        }
        let mut dist: Vec<Option<usize>> = vec![None; self.node_count];
        let mut queue = VecDeque::new();
        dist[src] = Some(0);
        queue.push_back(src);

        while let Some(u) = queue.pop_front() {
            let du = dist[u].unwrap_or(0);
            for e in &self.edges {
                if e.unlocked && e.from_node == u && dist[e.to_node].is_none() {
                    let nd = du + 1;
                    if e.to_node == dst {
                        return Some(nd);
                    }
                    dist[e.to_node] = Some(nd);
                    queue.push_back(e.to_node);
                }
            }
        }
        None
    }
}

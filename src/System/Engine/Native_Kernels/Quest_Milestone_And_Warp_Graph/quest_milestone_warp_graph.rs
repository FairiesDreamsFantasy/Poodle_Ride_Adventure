// SPDX-License-Identifier: GPL-3.0-or-later

pub const AREA_COUNT: usize = 12;
pub const DYMOND_POODLE_ID: u32 = 2;

#[repr(u32)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum AreaId {
    RastaManorFoyer = 0,
    DishwasherRoom = 1,
    TeaRoom = 2,
    LobbyElevator = 3,
    SkyRamp = 4,
    PorterManorFoyer = 5,
    RuggedPlayField = 6,
    SimulatedGarden = 7,
    WandasWarpHouse = 8,
    StoryBookDecisionZone = 9,
    StoryBookCourse = 10,
    UpperTapestryGallery = 11,
}

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub struct StorybookRideState {
    pub current_area: AreaId,
    pub active_poodle_id: u32,
    pub saved_return_poodle_id: u32,
    pub auto_switched_to_dymond: bool,
}

#[derive(Copy, Clone, Debug)]
pub struct MilestoneRule {
    pub bit: u8,
    pub required_mask: u64,
    pub reward_coins: u32,
}

#[derive(Copy, Clone, Debug)]
pub struct MilestoneSummary {
    pub completed_count: u32,
    pub unlockable_count: u32,
    pub unlockable_mask: u64,
    pub completion_ratio: f64,
}

const fn area_bit(a: AreaId) -> u16 {
    1u16 << (a as u32)
}

pub const fn official_start_area() -> AreaId {
    AreaId::RastaManorFoyer
}

pub const fn adjacency_mask(area: AreaId) -> u16 {
    match area {
        AreaId::RastaManorFoyer => {
            area_bit(AreaId::DishwasherRoom)
                | area_bit(AreaId::TeaRoom)
                | area_bit(AreaId::LobbyElevator)
                | area_bit(AreaId::SkyRamp)
                | area_bit(AreaId::PorterManorFoyer)
        }
        AreaId::DishwasherRoom => area_bit(AreaId::RastaManorFoyer),
        AreaId::TeaRoom => area_bit(AreaId::RastaManorFoyer) | area_bit(AreaId::SimulatedGarden),
        AreaId::LobbyElevator => {
            area_bit(AreaId::RastaManorFoyer) | area_bit(AreaId::UpperTapestryGallery)
        }
        AreaId::SkyRamp => area_bit(AreaId::RastaManorFoyer) | area_bit(AreaId::WandasWarpHouse),
        AreaId::PorterManorFoyer => {
            area_bit(AreaId::RastaManorFoyer)
                | area_bit(AreaId::RuggedPlayField)
                | area_bit(AreaId::SimulatedGarden)
        }
        AreaId::RuggedPlayField => {
            area_bit(AreaId::PorterManorFoyer) | area_bit(AreaId::SimulatedGarden)
        }
        AreaId::SimulatedGarden => {
            area_bit(AreaId::PorterManorFoyer)
                | area_bit(AreaId::RuggedPlayField)
                | area_bit(AreaId::TeaRoom)
        }
        AreaId::WandasWarpHouse => {
            area_bit(AreaId::SkyRamp) | area_bit(AreaId::StoryBookDecisionZone)
        }
        AreaId::StoryBookDecisionZone => {
            area_bit(AreaId::WandasWarpHouse) | area_bit(AreaId::StoryBookCourse)
        }
        AreaId::StoryBookCourse => {
            area_bit(AreaId::StoryBookDecisionZone) | area_bit(AreaId::WandasWarpHouse)
        }
        AreaId::UpperTapestryGallery => area_bit(AreaId::LobbyElevator),
    }
}

pub fn area_from_u32(v: u32) -> Option<AreaId> {
    match v {
        0 => Some(AreaId::RastaManorFoyer),
        1 => Some(AreaId::DishwasherRoom),
        2 => Some(AreaId::TeaRoom),
        3 => Some(AreaId::LobbyElevator),
        4 => Some(AreaId::SkyRamp),
        5 => Some(AreaId::PorterManorFoyer),
        6 => Some(AreaId::RuggedPlayField),
        7 => Some(AreaId::SimulatedGarden),
        8 => Some(AreaId::WandasWarpHouse),
        9 => Some(AreaId::StoryBookDecisionZone),
        10 => Some(AreaId::StoryBookCourse),
        11 => Some(AreaId::UpperTapestryGallery),
        _ => None,
    }
}

pub fn shortest_path(start: AreaId, goal: AreaId, unlocked_mask: u64) -> Vec<AreaId> {
    let mask = unlocked_mask | 1u64;
    let s = start as usize;
    let g = goal as usize;
    if ((mask >> s) & 1) == 0 || ((mask >> g) & 1) == 0 {
        return Vec::new();
    }
    if s == g {
        return vec![start];
    }

    let mut queue = [0usize; AREA_COUNT];
    let mut parent = [-1i32; AREA_COUNT];
    let mut visited = [false; AREA_COUNT];
    let mut head = 0usize;
    let mut tail = 0usize;

    queue[tail] = s;
    tail += 1;
    visited[s] = true;

    let mut found = false;
    while head < tail {
        let u = queue[head];
        head += 1;
        if u == g {
            found = true;
            break;
        }
        let adj = adjacency_mask(area_from_u32(u as u32).unwrap());
        for v in 0..AREA_COUNT {
            if ((adj >> v) & 1) != 0 && !visited[v] && ((mask >> v) & 1) != 0 {
                visited[v] = true;
                parent[v] = u as i32;
                queue[tail] = v;
                tail += 1;
            }
        }
    }

    if !found {
        return Vec::new();
    }

    let mut path = Vec::new();
    let mut cur = g as i32;
    while cur >= 0 {
        path.push(area_from_u32(cur as u32).unwrap());
        cur = parent[cur as usize];
    }
    path.reverse();
    path
}

pub fn apply_transition(mut state: StorybookRideState, target: AreaId) -> StorybookRideState {
    let prev = state.current_area;
    state.current_area = target;

    if target == AreaId::StoryBookDecisionZone {
        return state;
    }
    if prev == AreaId::StoryBookDecisionZone && target == AreaId::StoryBookCourse {
        if !state.auto_switched_to_dymond {
            state.saved_return_poodle_id = state.active_poodle_id;
            state.auto_switched_to_dymond = true;
        }
        state.active_poodle_id = DYMOND_POODLE_ID;
        return state;
    }
    if (prev == AreaId::StoryBookCourse || prev == AreaId::StoryBookDecisionZone)
        && target == AreaId::WandasWarpHouse
    {
        if state.auto_switched_to_dymond {
            state.active_poodle_id = state.saved_return_poodle_id;
            state.auto_switched_to_dymond = false;
        }
    }
    state
}

pub fn evaluate_milestones(completed_mask: u64, rules: &[MilestoneRule]) -> MilestoneSummary {
    if rules.is_empty() {
        return MilestoneSummary {
            completed_count: 0,
            unlockable_count: 0,
            unlockable_mask: 0,
            completion_ratio: 0.0,
        };
    }
    let mut completed = 0u32;
    let mut unlockable = 0u32;
    let mut unlock_mask = 0u64;
    for r in rules {
        if r.bit >= 64 {
            continue;
        }
        let bit_mask = 1u64 << r.bit;
        if (completed_mask & bit_mask) != 0 {
            completed += 1;
        } else if (completed_mask & r.required_mask) == r.required_mask {
            unlockable += 1;
            unlock_mask |= bit_mask;
        }
    }
    MilestoneSummary {
        completed_count: completed,
        unlockable_count: unlockable,
        unlockable_mask: unlock_mask,
        completion_ratio: completed as f64 / rules.len() as f64,
    }
}

// SPDX-License-Identifier: GPL-3.0-or-later

pub const SAVE_MAGIC: u32 = 0x5341_5250;
pub const SCHEMA_V1: u32 = 1;
pub const SCHEMA_V3: u32 = 3;
pub const LEVEL0_UNLOCK_BIT: u64 = 1;

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum BarkRoute {
    BowCrafted = 0,
    ClassicA = 1,
    ClassicAA = 2,
    BabylonianIsolated = 3,
}

#[repr(u8)]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum StorybookTheme {
    White = 0,
    Cream = 1,
    Night = 2,
}

#[derive(Copy, Clone, Debug)]
pub struct SaveEnvelopeV1 {
    pub magic: u32,
    pub version: u32,
    pub revision: u32,
    pub rider_id: u32,
    pub poodle_id: u32,
    pub area_id: u32,
    pub coins: i32,
    pub pos_x: f64,
    pub pos_y: f64,
    pub facing_deg: f64,
    pub prefer_classic_bark: bool,
    pub crc32c: u32,
}

#[derive(Copy, Clone, Debug)]
pub struct SaveEnvelopeV3 {
    pub magic: u32,
    pub version: u32,
    pub revision: u32,
    pub rider_id: u32,
    pub poodle_id: u32,
    pub pre_storybook_poodle_id: u32,
    pub area_id: u32,
    pub coins: i32,
    pub pos_x: f64,
    pub pos_y: f64,
    pub facing_deg: f64,
    pub bark_route: BarkRoute,
    pub prefer_classic_bark: bool,
    pub storybook_theme: StorybookTheme,
    pub auto_night_wellness: bool,
    pub touch_deck_expanded: bool,
    pub has_saved_return_poodle: bool,
    pub unlocked_areas_mask: u64,
    pub crc32c: u32,
}

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub struct PingPongChoice {
    pub active_slot: i32,
    pub next_write_slot: i32,
    pub chosen_revision: u32,
    pub slot_a_valid: bool,
    pub slot_b_valid: bool,
}

pub fn crc32c(bytes: &[u8]) -> u32 {
    let mut crc: u32 = 0xFFFF_FFFF;
    for &b in bytes {
        crc ^= b as u32;
        for _ in 0..8 {
            let mask = (crc & 1).wrapping_neg();
            crc = (crc >> 1) ^ (0x82F6_3B78 & mask);
        }
    }
    !crc
}

pub const fn is_valid_poodle_id(poodle_id: u32) -> bool {
    poodle_id <= 6
}

pub const fn resolve_bark_route(poodle_id: u32, prefer_classic: bool) -> BarkRoute {
    match poodle_id {
        0..=3 => {
            if prefer_classic {
                BarkRoute::ClassicA
            } else {
                BarkRoute::BowCrafted
            }
        }
        4 => BarkRoute::ClassicA,
        5 => BarkRoute::ClassicAA,
        6 => BarkRoute::BabylonianIsolated,
        _ => BarkRoute::ClassicA,
    }
}

pub fn normalize_degrees(deg: f64) -> f64 {
    if !deg.is_finite() {
        return 0.0;
    }
    let r = deg % 360.0;
    if r < 0.0 { r + 360.0 } else { r }
}

pub fn compute_v3_crc(e: &SaveEnvelopeV3) -> u32 {
    let mut buf = [0u8; 70];
    buf[0..4].copy_from_slice(&e.magic.to_le_bytes());
    buf[4..8].copy_from_slice(&e.version.to_le_bytes());
    buf[8..12].copy_from_slice(&e.revision.to_le_bytes());
    buf[12..16].copy_from_slice(&e.rider_id.to_le_bytes());
    buf[16..20].copy_from_slice(&e.poodle_id.to_le_bytes());
    buf[20..24].copy_from_slice(&e.pre_storybook_poodle_id.to_le_bytes());
    buf[24..28].copy_from_slice(&e.area_id.to_le_bytes());
    buf[28..32].copy_from_slice(&e.coins.to_le_bytes());
    buf[32..40].copy_from_slice(&e.pos_x.to_le_bytes());
    buf[40..48].copy_from_slice(&e.pos_y.to_le_bytes());
    buf[48..56].copy_from_slice(&e.facing_deg.to_le_bytes());
    buf[56] = e.bark_route as u8;
    buf[57] = e.prefer_classic_bark as u8;
    buf[58] = e.storybook_theme as u8;
    buf[59] = e.auto_night_wellness as u8;
    buf[60] = e.touch_deck_expanded as u8;
    buf[61] = e.has_saved_return_poodle as u8;
    buf[62..70].copy_from_slice(&e.unlocked_areas_mask.to_le_bytes());
    crc32c(&buf)
}

pub fn migrate_v1_to_v3(src: &SaveEnvelopeV1) -> Option<SaveEnvelopeV3> {
    if src.magic != SAVE_MAGIC || src.version != SCHEMA_V1 || !is_valid_poodle_id(src.poodle_id) {
        return None;
    }
    let area_bit = if src.area_id < 64 { 1u64 << src.area_id } else { 0 };
    let mut out = SaveEnvelopeV3 {
        magic: SAVE_MAGIC,
        version: SCHEMA_V3,
        revision: src.revision,
        rider_id: src.rider_id,
        poodle_id: src.poodle_id,
        pre_storybook_poodle_id: src.poodle_id,
        area_id: src.area_id,
        coins: src.coins.max(0),
        pos_x: if src.pos_x.is_finite() { src.pos_x } else { 0.0 },
        pos_y: if src.pos_y.is_finite() { src.pos_y } else { 0.0 },
        facing_deg: normalize_degrees(src.facing_deg),
        bark_route: resolve_bark_route(src.poodle_id, src.prefer_classic_bark),
        prefer_classic_bark: src.prefer_classic_bark,
        storybook_theme: StorybookTheme::Cream,
        auto_night_wellness: true,
        touch_deck_expanded: false,
        has_saved_return_poodle: false,
        unlocked_areas_mask: LEVEL0_UNLOCK_BIT | area_bit,
        crc32c: 0,
    };
    out.crc32c = compute_v3_crc(&out);
    Some(out)
}

pub fn select_ping_pong_slot(slot_a: &SaveEnvelopeV3, slot_b: &SaveEnvelopeV3) -> PingPongChoice {
    let a_ok = slot_a.magic == SAVE_MAGIC
        && slot_a.version == SCHEMA_V3
        && is_valid_poodle_id(slot_a.poodle_id)
        && compute_v3_crc(slot_a) == slot_a.crc32c;
    let b_ok = slot_b.magic == SAVE_MAGIC
        && slot_b.version == SCHEMA_V3
        && is_valid_poodle_id(slot_b.poodle_id)
        && compute_v3_crc(slot_b) == slot_b.crc32c;

    match (a_ok, b_ok) {
        (true, true) if slot_b.revision > slot_a.revision => PingPongChoice {
            active_slot: 1,
            next_write_slot: 0,
            chosen_revision: slot_b.revision,
            slot_a_valid: true,
            slot_b_valid: true,
        },
        (true, true) => PingPongChoice {
            active_slot: 0,
            next_write_slot: 1,
            chosen_revision: slot_a.revision,
            slot_a_valid: true,
            slot_b_valid: true,
        },
        (true, false) => PingPongChoice {
            active_slot: 0,
            next_write_slot: 1,
            chosen_revision: slot_a.revision,
            slot_a_valid: true,
            slot_b_valid: false,
        },
        (false, true) => PingPongChoice {
            active_slot: 1,
            next_write_slot: 0,
            chosen_revision: slot_b.revision,
            slot_a_valid: false,
            slot_b_valid: true,
        },
        (false, false) => PingPongChoice {
            active_slot: -1,
            next_write_slot: 0,
            chosen_revision: 0,
            slot_a_valid: false,
            slot_b_valid: false,
        },
    }
}

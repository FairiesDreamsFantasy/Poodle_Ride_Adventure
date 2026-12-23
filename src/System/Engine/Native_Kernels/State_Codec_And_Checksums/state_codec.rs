// SPDX-License-Identifier: GPL-3.0-or-later
// Poodle Ride Adventure — Binary State Codec, CRC32C, FNV-1a & Rollback Ring Kernel (Rust)

pub const STATE_MAGIC: u32 = 0x32415250;
pub const SCHEMA_VERSION: u32 = 2;

#[derive(Copy, Clone, Debug, Default)]
pub struct StateSnapshot {
    pub tick: u64, pub area_id: i32, pub poodle_id: i32, pub rider_id: i32, pub gait_mode: i32,
    pub x_ft: f64, pub y_ft: f64, pub z_ft: f64, pub flags: u32, pub checksum_crc32c: u32,
}

pub fn crc32c(data: &[u8]) -> u32 {
    let mut crc = 0xFFFF_FFFFu32;
    for &b in data {
        crc ^= b as u32;
        for _ in 0..8 {
            let mask = (crc & 1).wrapping_neg();
            crc = (crc >> 1) ^ (0x82F6_3B78 & mask);
        }
    }
    !crc
}

pub fn fnv1a_64(data: &[u8]) -> u64 {
    let mut h = 14695981039346656037u64;
    for &b in data { h ^= b as u64; h = h.wrapping_mul(1099511628211); }
    h
}

pub fn zigzag_encode(v: i64) -> u64 { ((v << 1) ^ (v >> 63)) as u64 }
pub fn zigzag_decode(u: u64) -> i64 { ((u >> 1) as i64) ^ -((u & 1) as i64) }

pub fn encode_snapshot(s: &StateSnapshot) -> [u8; 64] {
    let mut out = [0u8; 64];
    out[0..4].copy_from_slice(&STATE_MAGIC.to_le_bytes());
    out[4..8].copy_from_slice(&SCHEMA_VERSION.to_le_bytes());
    out[8..16].copy_from_slice(&s.tick.to_le_bytes());
    out[16..20].copy_from_slice(&s.area_id.to_le_bytes());
    out[20..24].copy_from_slice(&s.poodle_id.to_le_bytes());
    out[24..28].copy_from_slice(&s.rider_id.to_le_bytes());
    out[28..32].copy_from_slice(&s.gait_mode.to_le_bytes());
    out[32..40].copy_from_slice(&s.x_ft.to_le_bytes());
    out[40..48].copy_from_slice(&s.y_ft.to_le_bytes());
    out[48..56].copy_from_slice(&s.z_ft.to_le_bytes());
    out[56..60].copy_from_slice(&s.flags.to_le_bytes());
    let crc = crc32c(&out[0..60]);
    out[60..64].copy_from_slice(&crc.to_le_bytes());
    out
}

pub fn decode_snapshot(buf: &[u8]) -> Option<StateSnapshot> {
    if buf.len() < 64 { return None; }
    if u32::from_le_bytes(buf[0..4].try_into().ok()?) != STATE_MAGIC { return None; }
    if u32::from_le_bytes(buf[4..8].try_into().ok()?) != SCHEMA_VERSION { return None; }
    let stored = u32::from_le_bytes(buf[60..64].try_into().ok()?);
    if stored != crc32c(&buf[0..60]) { return None; }
    Some(StateSnapshot {
        tick: u64::from_le_bytes(buf[8..16].try_into().ok()?),
        area_id: i32::from_le_bytes(buf[16..20].try_into().ok()?),
        poodle_id: i32::from_le_bytes(buf[20..24].try_into().ok()?),
        rider_id: i32::from_le_bytes(buf[24..28].try_into().ok()?),
        gait_mode: i32::from_le_bytes(buf[28..32].try_into().ok()?),
        x_ft: f64::from_le_bytes(buf[32..40].try_into().ok()?),
        y_ft: f64::from_le_bytes(buf[40..48].try_into().ok()?),
        z_ft: f64::from_le_bytes(buf[48..56].try_into().ok()?),
        flags: u32::from_le_bytes(buf[56..60].try_into().ok()?),
        checksum_crc32c: stored,
    })
}

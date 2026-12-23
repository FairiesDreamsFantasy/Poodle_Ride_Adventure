// SPDX-License-Identifier: GPL-3.0-or-later

#[repr(i32)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum ResolvedRiderKey {
    Unknown = -1,
    FairyRider = 0,
    Mary = 1,
    Edward = 2,
    GeorgeBlake = 3,
    AngelaBlake = 4,
    SeanWhite = 5,
    ShannonWhite = 6,
    Femmy = 7,
    PhilipUncategorized = 8,
    PriscillaQuarantined = 99,
}

#[derive(Clone, Copy, Debug)]
pub struct RiderGuardVerdict {
    pub key: ResolvedRiderKey,
    pub fnv1a_hash: u64,
    pub is_selectable: bool,
    pub is_babylon_free: bool,
    pub is_uncategorized_preserved: bool,
    pub is_babylonian_quarantined: bool,
    pub allow_primary_pov: bool,
    pub allow_primary_mount: bool,
}

pub fn fnv1a_ascii_lower(name: &str) -> u64 {
    let mut h: u64 = 14695981039346656037;
    for &b in name.as_bytes() {
        let lc = if b.is_ascii_uppercase() { b + 32 } else { b };
        h ^= lc as u64;
        h = h.wrapping_mul(1099511628211);
    }
    h
}

pub fn disambiguate(name_or_id: &str) -> RiderGuardVerdict {
    let trimmed = name_or_id.trim();
    let hash = fnv1a_ascii_lower(trimmed);
    let key = match trimmed.to_ascii_lowercase().as_str() {
        "fairy-rider" | "fairy_rider" | "fairy rider" => ResolvedRiderKey::FairyRider,
        "mary" => ResolvedRiderKey::Mary,
        "edward" => ResolvedRiderKey::Edward,
        "george" | "george_blake" | "george blake" => ResolvedRiderKey::GeorgeBlake,
        "angela" | "angela_blake" | "angela blake" => ResolvedRiderKey::AngelaBlake,
        "sean" | "sean_white" | "sean white" => ResolvedRiderKey::SeanWhite,
        "shannon" | "shannon_white" | "shannon white" => ResolvedRiderKey::ShannonWhite,
        "femmy" => ResolvedRiderKey::Femmy,
        "philip" => ResolvedRiderKey::PhilipUncategorized,
        "priscilla" => ResolvedRiderKey::PriscillaQuarantined,
        _ => ResolvedRiderKey::Unknown,
    };

    match key {
        ResolvedRiderKey::PhilipUncategorized => RiderGuardVerdict {
            key,
            fnv1a_hash: hash,
            is_selectable: true,
            is_babylon_free: false,
            is_uncategorized_preserved: true,
            is_babylonian_quarantined: false,
            allow_primary_pov: true,
            allow_primary_mount: true,
        },
        ResolvedRiderKey::PriscillaQuarantined => RiderGuardVerdict {
            key,
            fnv1a_hash: hash,
            is_selectable: false,
            is_babylon_free: false,
            is_uncategorized_preserved: false,
            is_babylonian_quarantined: true,
            allow_primary_pov: false,
            allow_primary_mount: false,
        },
        ResolvedRiderKey::Unknown => RiderGuardVerdict {
            key,
            fnv1a_hash: hash,
            is_selectable: false,
            is_babylon_free: false,
            is_uncategorized_preserved: false,
            is_babylonian_quarantined: false,
            allow_primary_pov: false,
            allow_primary_mount: false,
        },
        _ => RiderGuardVerdict {
            key,
            fnv1a_hash: hash,
            is_selectable: true,
            is_babylon_free: true,
            is_uncategorized_preserved: false,
            is_babylonian_quarantined: false,
            allow_primary_pov: true,
            allow_primary_mount: true,
        },
    }
}

pub fn verify_isolation(verdict: &RiderGuardVerdict) -> bool {
    match verdict.key {
        ResolvedRiderKey::PriscillaQuarantined => {
            verdict.is_babylonian_quarantined
                && !verdict.is_babylon_free
                && !verdict.allow_primary_pov
                && !verdict.allow_primary_mount
        }
        ResolvedRiderKey::PhilipUncategorized => {
            verdict.is_uncategorized_preserved
                && !verdict.is_babylon_free
                && !verdict.is_babylonian_quarantined
        }
        ResolvedRiderKey::Unknown => !verdict.is_selectable,
        _ => verdict.is_babylon_free && !verdict.is_babylonian_quarantined,
    }
}

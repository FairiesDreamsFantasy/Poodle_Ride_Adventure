//! SPDX-License-Identifier: GPL-3.0-or-later
//! SPDX License & Copyleft Header Verification in Rust
//! Ported from Opossum Ride Adventure for Poodle Ride Adventure Copyleft Enforcement.
//! Enforces GNU GPL v3.0 or later (`GPL-3.0-or-later` / `GPL-3.0+`) and rejects
//! permissive Apache-2.0 / MIT substitutions.

pub fn contains_spdx_identifier(header_text: &str, allowed_ids: &[&str]) -> bool {
    for line in header_text.lines().take(24) {
        if let Some(pos) = line.find("SPDX-License-Identifier:") {
            let token = line[pos + "SPDX-License-Identifier:".len()..].trim();
            if allowed_ids.iter().any(|id| token == *id) {
                return true;
            }
        }
    }
    false
}

pub fn verify_gpl3_or_later_spdx(header_text: &str) -> bool {
    let forbidden = ["apache-2.0", "mit", "bsd-", "isc", "gpl-3.0-only"];
    for line in header_text.lines().take(24) {
        let low = line.to_ascii_lowercase();
        if let Some(pos) = low.find("spdx-license-identifier:") {
            let expr = low[pos + "spdx-license-identifier:".len()..].trim();
            if forbidden.iter().any(|bad| expr.contains(bad)) {
                return false;
            }
            if expr.contains("gpl-3.0-or-later") || expr.contains("gpl-3.0+") {
                return true;
            }
        }
    }
    false
}


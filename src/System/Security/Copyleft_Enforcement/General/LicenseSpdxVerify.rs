/// SPDX License & Copyleft Header Verification in Rust
/// Ported from Opossum Ride Adventure for Poodle Ride Adventure Copyleft Enforcement.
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

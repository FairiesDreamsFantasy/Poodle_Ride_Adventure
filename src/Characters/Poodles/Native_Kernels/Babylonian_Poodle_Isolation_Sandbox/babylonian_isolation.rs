// SPDX-License-Identifier: GPL-3.0-or-later

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum BabylonianSubject {
    None,
    OlgaOlivia,
    Chloe,
}

#[derive(Debug, Clone, Copy)]
pub struct BabylonianSandbox {
    pub subject: BabylonianSubject,
    rng: u32,
}

impl BabylonianSandbox {
    pub const USES_STEP_16: bool = false;
    pub const USES_GALLOP_123: bool = false;
    pub const USES_ELEGANT_BARK: bool = false;
    pub const USES_CRAFTED_JUMP: bool = false;
    pub const WARM_AND_DRY_NOSE: bool = false;

    pub fn new(subject: BabylonianSubject, seed: u32) -> Self {
        Self { subject, rng: if seed == 0 { 0x517CC1B7 } else { seed } }
    }

    fn next_u32(&mut self) -> u32 {
        let mut x = if self.rng == 0 { 0x9E3779B9 } else { self.rng };
        x ^= x << 13;
        x ^= x >> 17;
        x ^= x << 5;
        self.rng = x;
        x
    }

    fn bipolar(raw: u32) -> f64 {
        ((raw & 0x00FF_FFFF) as f64 / 0x00FF_FFFF as f64) * 2.0 - 1.0
    }

    pub fn step_chaotic(&mut self) -> (f64, f64, f64, f64) {
        let r1 = self.next_u32();
        let r2 = self.next_u32();
        let r3 = self.next_u32();
        (
            2.4 * Self::bipolar(r1),
            3.1 * Self::bipolar(r2),
            0.38 * Self::bipolar(r3),
            380.0 + 190.0 * (0.5 * (Self::bipolar(r1 ^ r3) + 1.0)),
        )
    }
}

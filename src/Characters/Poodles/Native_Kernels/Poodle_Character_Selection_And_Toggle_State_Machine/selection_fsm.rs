// SPDX-License-Identifier: GPL-3.0-or-later
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum MountId {
    Abigay = 0,
    AnninneAmelia = 1,
    Dymond = 2,
    Abigail = 3,
    ClassicWhite = 4,
    ClassicSmall = 5,
    ClassicYellow = 6,
    OlgaOlivia = 7,
}

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum BarkSetting {
    Bow = 0,
    ClassicA = 1,
    ClassicAA = 2,
    BabylonNoise = 3,
}

#[derive(Copy, Clone, Debug, Eq, PartialEq)]
pub enum ZoneScreen {
    PlayArea = 0,
    SelectionMenu = 1,
    StorybookDecision = 2,
    StorybookCourse = 3,
    WandasWarpHouse = 4,
    Inventory = 5,
}

#[derive(Copy, Clone, Debug)]
pub struct PoodleSelectionState {
    pub active_poodle: MountId,
    pub saved_prior_poodle: MountId,
    pub has_saved_prior: bool,
    pub zone: ZoneScreen,
    pub user_prefers_classic_bark: bool,
    pub focused_card_index: u32,
    pub card_count: u32,
}

#[derive(Copy, Clone, Debug)]
pub struct InputDispatch {
    pub move_poodle: bool,
    pub navigate_ui: bool,
    pub next_card_delta: i32,
    pub resolved_bark: BarkSetting,
}

impl PoodleSelectionState {
    pub fn new(initial: MountId) -> Self {
        Self {
            active_poodle: initial,
            saved_prior_poodle: initial,
            has_saved_prior: false,
            zone: ZoneScreen::PlayArea,
            user_prefers_classic_bark: false,
            focused_card_index: initial as u32,
            card_count: 8,
        }
    }

    pub fn resolve_bark(&self) -> BarkSetting {
        match self.active_poodle {
            MountId::OlgaOlivia => BarkSetting::BabylonNoise,
            MountId::ClassicWhite | MountId::ClassicSmall => BarkSetting::ClassicA,
            MountId::ClassicYellow => BarkSetting::ClassicAA,
            MountId::Dymond => if self.user_prefers_classic_bark { BarkSetting::ClassicAA } else { BarkSetting::Bow },
            _ => if self.user_prefers_classic_bark { BarkSetting::ClassicA } else { BarkSetting::Bow },
        }
    }

    pub fn toggle_bark_preference(&mut self) {
        if (self.active_poodle as u32) <= (MountId::Abigail as u32) {
            self.user_prefers_classic_bark = !self.user_prefers_classic_bark;
        }
    }

    pub fn transition_zone(&mut self, next_zone: ZoneScreen) {
        match next_zone {
            ZoneScreen::StorybookDecision => {
                self.zone = next_zone;
            }
            ZoneScreen::StorybookCourse => {
                if !self.has_saved_prior {
                    self.saved_prior_poodle = self.active_poodle;
                    self.has_saved_prior = true;
                }
                self.active_poodle = MountId::Dymond;
                self.zone = next_zone;
            }
            ZoneScreen::WandasWarpHouse => {
                if self.has_saved_prior {
                    self.active_poodle = self.saved_prior_poodle;
                    self.has_saved_prior = false;
                }
                self.zone = next_zone;
            }
            _ => {
                self.zone = next_zone;
            }
        }
    }

    pub fn route_arrow_key(&mut self, delta: i32) -> InputDispatch {
        let ui_locked = matches!(
            self.zone,
            ZoneScreen::SelectionMenu | ZoneScreen::StorybookDecision | ZoneScreen::Inventory
        );
        let bark = self.resolve_bark();
        if ui_locked {
            if self.card_count > 0 {
                let n = self.card_count as i64;
                let idx = ((self.focused_card_index as i64 + delta as i64).rem_euclid(n)) as u32;
                self.focused_card_index = idx;
            }
            InputDispatch { move_poodle: false, navigate_ui: true, next_card_delta: delta, resolved_bark: bark }
        } else {
            InputDispatch { move_poodle: true, navigate_ui: false, next_card_delta: 0, resolved_bark: bark }
        }
    }
}

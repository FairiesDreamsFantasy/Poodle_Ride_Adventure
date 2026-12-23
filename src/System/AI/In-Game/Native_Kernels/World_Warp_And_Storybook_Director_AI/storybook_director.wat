;; SPDX-License-Identifier: GPL-3.0-or-later
;; Poodle Ride Adventure — World Warp & Storybook Director AI (WebAssembly Text)
;; Encodes Story Book Decision Zone preservation, Course auto-Dymond switching,
;; Wanda's Warp House return restoration, Sky Ramp 19.5 ft check, and Night wellness hours.

(module
  (memory (export "memory") 1)

  ;; Zone constants: 0=RastaManorL0, 1=WandasWarpHouse, 2=DecisionZone, 3=StoryBookCourse
  ;; Poodle constants: 0=Abigay, 1=Anninne-Amelia, 2=Dymond, 3=Abigail
  (global $zone (mut i32) (i32.const 0))
  (global $active_poodle (mut i32) (i32.const 0))
  (global $saved_poodle (mut i32) (i32.const 0))
  (global $has_saved (mut i32) (i32.const 0))
  (global $transitions (mut i32) (i32.const 0))

  (func (export "pra_ai_story_init") (param $initial_poodle i32)
    (global.set $zone (i32.const 0))
    (global.set $active_poodle (local.get $initial_poodle))
    (global.set $saved_poodle (local.get $initial_poodle))
    (global.set $has_saved (i32.const 0))
    (global.set $transitions (i32.const 0))
  )

  (func (export "pra_ai_story_verify_level_zero") (result i32)
    (if (result i32) (i32.eqz (global.get $transitions))
      (then (i32.eqz (global.get $zone)))
      (else (i32.const 1))
    )
  )

  (func (export "pra_ai_story_validate_sky_ramp") (param $width_ft f64) (result i32)
    (f64.le (f64.abs (f64.sub (local.get $width_ft) (f64.const 19.5))) (f64.const 1e-6))
  )

  (func (export "pra_ai_story_transition") (param $target_zone i32) (result i32)
    (local $prev i32)
    (local.set $prev (global.get $zone))

    (if (i32.eq (local.get $target_zone) (i32.const 2))
      (then
        ;; Decision Zone: preserve active poodle
        (global.set $zone (i32.const 2))
      )
      (else
        (if (i32.eq (local.get $target_zone) (i32.const 3))
          (then
            ;; StoryBookCourse: save prior poodle if unsaved, switch to Dymond (2)
            (if (i32.eqz (global.get $has_saved))
              (then
                (global.set $saved_poodle (global.get $active_poodle))
                (global.set $has_saved (i32.const 1))
              )
            )
            (global.set $active_poodle (i32.const 2))
            (global.set $zone (i32.const 3))
          )
          (else
            (if (i32.and
                  (i32.eq (local.get $target_zone) (i32.const 1))
                  (i32.or (i32.eq (local.get $prev) (i32.const 3)) (i32.eq (local.get $prev) (i32.const 2))))
              (then
                ;; Return to WandasWarpHouse: restore saved poodle
                (if (global.get $has_saved)
                  (then
                    (global.set $active_poodle (global.get $saved_poodle))
                    (global.set $has_saved (i32.const 0))
                  )
                )
                (global.set $zone (i32.const 1))
              )
              (else
                (global.set $zone (local.get $target_zone))
              )
            )
          )
        )
      )
    )

    (global.set $transitions (i32.add (global.get $transitions) (i32.const 1)))
    (global.get $active_poodle)
  )

  ;; Night wellness hours: 16:00 through 03:00 (inclusive)
  (func $is_night (export "pra_ai_story_is_night_wellness_hour") (param $hour24 i32) (result i32)
    (local $h i32)
    (local.set $h (i32.rem_u (local.get $hour24) (i32.const 24)))
    (i32.or (i32.ge_u (local.get $h) (i32.const 16)) (i32.le_u (local.get $h) (i32.const 3)))
  )

  ;; Theme resolution: 0=White, 1=Cream, 2=Night
  (func (export "pra_ai_story_resolve_theme") (param $pref i32) (param $hour24 i32) (param $respect_auto i32) (result i32)
    (if (result i32) (i32.and (local.get $respect_auto) (call $is_night (local.get $hour24)))
      (then (i32.const 2))
      (else (local.get $pref))
    )
  )

  (func (export "pra_ai_story_active_poodle") (result i32)
    (global.get $active_poodle)
  )
)

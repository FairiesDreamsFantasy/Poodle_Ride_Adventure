;; SPDX-License-Identifier: GPL-3.0-or-later
;; Puzzle Recognition, Dihedral D4 Symmetry & Rhythm Classifier (WebAssembly Text)

(module
  ;; Check binary relation: 0 = !=, 1 = <, 2 = |a-b| == 1
  (func (export "relation_satisfied") (param $a i32) (param $b i32) (param $rel i32) (result i32)
    (local $d i32)
    (if (i32.eq (local.get $rel) (i32.const 0))
      (then (return (i32.ne (local.get $a) (local.get $b)))))
    (if (i32.eq (local.get $rel) (i32.const 1))
      (then (return (i32.lt_s (local.get $a) (local.get $b)))))
    (if (i32.eq (local.get $rel) (i32.const 2))
      (then
        (local.set $d (i32.sub (local.get $a) (local.get $b)))
        (return (i32.or (i32.eq (local.get $d) (i32.const 1))
                        (i32.eq (local.get $d) (i32.const -1))))))
    (i32.ne (local.get $a) (local.get $b)))

  ;; Transform a 4x4 bitmask under D4 symmetry op [0..7]
  (func $grid_transform_d4 (export "grid_transform_d4") (param $mask i32) (param $op i32) (result i32)
    (local $out i32)
    (local $r i32)
    (local $c i32)
    (local $nr i32)
    (local $nc i32)
    (local $mode i32)
    (local.set $out (i32.const 0))
    (local.set $mode (i32.and (local.get $op) (i32.const 7)))
    (local.set $r (i32.const 0))
    (block $r_done
      (loop $r_loop
        (br_if $r_done (i32.ge_u (local.get $r) (i32.const 4)))
        (local.set $c (i32.const 0))
        (block $c_done
          (loop $c_loop
            (br_if $c_done (i32.ge_u (local.get $c) (i32.const 4)))
            (if (i32.and
                  (i32.shr_u (local.get $mask)
                    (i32.add (i32.mul (local.get $r) (i32.const 4)) (local.get $c)))
                  (i32.const 1))
              (then
                (local.set $nr (local.get $r))
                (local.set $nc (local.get $c))
                (if (i32.eq (local.get $mode) (i32.const 1))
                  (then
                    (local.set $nr (local.get $c))
                    (local.set $nc (i32.sub (i32.const 3) (local.get $r)))))
                (if (i32.eq (local.get $mode) (i32.const 2))
                  (then
                    (local.set $nr (i32.sub (i32.const 3) (local.get $r)))
                    (local.set $nc (i32.sub (i32.const 3) (local.get $c)))))
                (if (i32.eq (local.get $mode) (i32.const 3))
                  (then
                    (local.set $nr (i32.sub (i32.const 3) (local.get $c)))
                    (local.set $nc (local.get $r))))
                (if (i32.eq (local.get $mode) (i32.const 4))
                  (then
                    (local.set $nc (i32.sub (i32.const 3) (local.get $c)))))
                (if (i32.eq (local.get $mode) (i32.const 5))
                  (then
                    (local.set $nr (i32.sub (i32.const 3) (local.get $r)))))
                (if (i32.eq (local.get $mode) (i32.const 6))
                  (then
                    (local.set $nr (local.get $c))
                    (local.set $nc (local.get $r))))
                (if (i32.eq (local.get $mode) (i32.const 7))
                  (then
                    (local.set $nr (i32.sub (i32.const 3) (local.get $c)))
                    (local.set $nc (i32.sub (i32.const 3) (local.get $r)))))
                (local.set $out
                  (i32.or (local.get $out)
                    (i32.shl (i32.const 1)
                      (i32.add (i32.mul (local.get $nr) (i32.const 4)) (local.get $nc)))))))
            (local.set $c (i32.add (local.get $c) (i32.const 1)))
            (br $c_loop)))
        (local.set $r (i32.add (local.get $r) (i32.const 1)))
        (br $r_loop)))
    (local.get $out))

  ;; Canonical D4 minimum bitmask across all 8 dihedral symmetries
  (func $grid_canonical_d4 (export "grid_canonical_d4") (param $mask i32) (result i32)
    (local $best i32)
    (local $op i32)
    (local $cand i32)
    (local.set $best (i32.const 65535))
    (local.set $op (i32.const 0))
    (block $done
      (loop $loop
        (br_if $done (i32.ge_u (local.get $op) (i32.const 8)))
        (local.set $cand (call $grid_transform_d4 (local.get $mask) (local.get $op)))
        (if (i32.lt_u (local.get $cand) (local.get $best))
          (then (local.set $best (local.get $cand))))
        (local.set $op (i32.add (local.get $op) (i32.const 1)))
        (br $loop)))
    (local.get $best))

  ;; Classify average beat interval (ms): 1=400ms Std A, 2=300ms Std AA, 3=Nyhabinghi, 0=Unknown
  (func (export "classify_avg_rhythm_ms") (param $avg_ms f64) (param $tol f64) (result i32)
    (if (f64.le (f64.abs (f64.sub (local.get $avg_ms) (f64.const 400.0)))
                (f64.mul (f64.const 400.0) (local.get $tol)))
      (then (return (i32.const 1))))
    (if (f64.le (f64.abs (f64.sub (local.get $avg_ms) (f64.const 300.0)))
                (f64.mul (f64.const 300.0) (local.get $tol)))
      (then (return (i32.const 2))))
    (if (i32.and (f64.ge (local.get $avg_ms) (f64.const 550.0))
                 (f64.le (local.get $avg_ms) (f64.const 1250.0)))
      (then (return (i32.const 3))))
    (i32.const 0))

  ;; Remaining unsatisfied switches in 64-bit puzzle target mask
  (func (export "remaining_switches") (param $current i64) (param $target i64) (result i32)
    (i32.wrap_i64
      (i64.popcnt (i64.and (local.get $target) (i64.xor (local.get $current) (i64.const -1))))))
)

;; SPDX-License-Identifier: GPL-3.0-or-later
;; Asynchronous IndexedDB transaction WAL serialization, retry backoff, and schema version integrity.
(module
  (func (export "pra_stt_idb_const_primary") (result f64)
    (f64.const 8.0)
  )
  (func (export "pra_stt_idb_const_denom") (result f64)
    (f64.const 3.0)
  )
  (func (export "pra_stt_idb_const_bias") (result f64)
    (f64.const 32.0)
  )
  (func (export "pra_stt_idb_evaluate_primary") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add
        (f64.add
          (f64.mul (f64.abs (local.get $alpha)) (f64.const 0.6180339887))
          (f64.mul (f64.abs (local.get $beta)) (f64.const 0.3819660113))
        )
        (f64.const 8.0)
      )
      (f64.max (f64.const 3.0) (f64.const 1.0))
    )
  )
  (func (export "pra_stt_idb_normalized_margin") (param $alpha f64) (param $beta f64) (result f64)
    (f64.div
      (f64.add (f64.add (f64.abs (local.get $alpha)) (f64.abs (local.get $beta))) (f64.const 32.0))
      (f64.add (f64.add (f64.abs (f64.const 8.0)) (f64.abs (f64.const 32.0))) (f64.const 1.0))
    )
  )
)

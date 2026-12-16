(module
  ;; Building_Blocks Footprint Area Kernel: widthFeet * lengthFeet
  (func (export "op") (param $w i32) (param $l i32) (result i32)
    (i32.mul (local.get $w) (local.get $l)))
)

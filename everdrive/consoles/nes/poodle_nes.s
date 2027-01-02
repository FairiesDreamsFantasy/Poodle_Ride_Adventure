; @license SPDX-License-Identifier: GPL-3.0-or-later
; Poodle Ride Adventure — Pure 6502 Native NES ROM (EverDrive N8 / N8 Pro)
; Version 0.9.9.9.3 — Zero HTML, Zero JavaScript, Pure Ricoh 2A03 Machine Code
;
; Craftsmanship Invariants Preserved:
;   - Visual HUD strictly ABOVE playfield canvas (v0.9.9.7)
;   - Level 0 Rasta-Manor Floor Foyer pink-and-white ceramic tiles (no rug)
;   - 19.5 ft Sky Ramp, Garden (North Wind Chimes / South Subway), Dishwasher Room (Hot Water ON)
;   - Zero-Fallback explicit branches for all 4 crafted poodles:
;       0: Abigay Rose Kone          (Std A  400ms=24f gallop, 150ms=9f echo)
;       1: Anninne-Amelia Rose J.    (Std A  400ms=24f gallop, 120ms=7f echo)
;       2: Dymond Daisy Qin-Reynolds (Std A  400ms=24f gallop, 150ms=9f echo)
;       3: Abigail Marigold Kenyatta (Std AA 300ms=18f gallop, 150ms=9f echo)
;   - Head Stability: Poodle head OAM sprite locked to poodle_bob, independent of rider_lean.

.segment "HEADER"
    .byte "NES", $1A        ; iNES v1.0 magic
    .byte 2                 ; 2 x 16 KiB PRG-ROM = 32 KiB (NROM-256)
    .byte 1                 ; 1 x 8 KiB CHR-ROM = 8 KiB
    .byte $01               ; Vertical mirroring, Mapper 0 (NROM)
    .byte $00               ; Mapper 0 high nibble
    .res 8, $00             ; Unused padding

.segment "ZEROPAGE"
frame_lo:       .res 1
nmi_ready:      .res 1
pad_curr:       .res 1
pad_prev:       .res 1
pad_new:        .res 1
poodle_id:      .res 1      ; 0..3 explicit crafted poodles (Zero-Fallback)
room_id:        .res 1      ; 0=Floor Foyer, 1=Sky Ramp, 2=Garden, 3=Dishwasher
player_x:       .res 1
player_y:       .res 1
rider_lean:     .res 1
poodle_bob:     .res 1
gallop_timer:   .res 1
gallop_beat:    .res 1
echo_timer:     .res 1
echo_pitch_lo:  .res 1
echo_pitch_hi:  .res 1
hud_dirty:      .res 1
tmp0:           .res 1
tmp1:           .res 1
ptr_lo:         .res 1
ptr_hi:         .res 1

OAM_BUF = $0200

.segment "CODE"

reset:
    sei
    cld
    ldx #$40
    stx $4017               ; Disable APU frame IRQ
    ldx #$FF
    txs                     ; Set stack pointer to $01FF
    inx                     ; X = 0
    stx $2000               ; Disable NMI
    stx $2001               ; Disable rendering
    stx $4010               ; Disable DMC IRQs

    ; Wait for 1st PPU VBlank
vblank_wait1:
    bit $2002
    bpl vblank_wait1

    ; Clear Zero Page and $0200 OAM shadow RAM
    lda #$00
    tax
clear_ram:
    sta $0000, x
    sta $0300, x
    sta $0400, x
    lda #$FE
    sta OAM_BUF, x          ; Hide all OAM sprites offscreen
    lda #$00
    inx
    bne clear_ram

    ; Wait for 2nd PPU VBlank (PPU now warm and ready)
vblank_wait2:
    bit $2002
    bpl vblank_wait2

    ; Initialize APU channels (Pulse 1, Pulse 2, Triangle, Noise)
    lda #$0F
    sta $4015

    ; Load Initial State (Level 0 Floor Foyer, Abigay Rose Kone)
    lda #$00
    sta poodle_id
    sta room_id
    sta gallop_timer
    sta gallop_beat
    sta echo_timer
    lda #$78
    sta player_x
    lda #$88
    sta player_y
    lda #$01
    sta hud_dirty

    ; Load PPU Palettes + Full Nametable (HUD ABOVE Play Canvas v0.9.9.7)
    jsr load_palettes
    jsr draw_initial_screen
    jsr update_sprites

    ; Play welcoming Level 0 chime + Abigay BOW greeting
    jsr play_poodle_bark

    ; Enable NMI + Background + Sprites (BG=Bank 0, Sprites=Bank 1)
    lda #%10001000
    sta $2000
    lda #%00011110
    sta $2001

; ---- Main 60Hz Frame Loop ----
main_loop:
    lda nmi_ready
    beq main_loop
    lda #$00
    sta nmi_ready

    inc frame_lo
    jsr read_joypad
    jsr handle_input
    jsr update_audio_echo
    jsr update_sprites
    jmp main_loop

; ---- Read Standard NES Joypad ($4016) ----
; Bit order after 8 shifts: A(7), B(6), SELECT(5), START(4), UP(3), DOWN(2), LEFT(1), RIGHT(0)
read_joypad:
    lda pad_curr
    sta pad_prev
    lda #$01
    sta $4016
    lda #$00
    sta $4016
    ldx #$08
read_pad_bit:
    lda $4016
    lsr a
    rol pad_curr
    dex
    bne read_pad_bit
    lda pad_prev
    eor #$FF
    and pad_curr
    sta pad_new
    rts

; ---- Handle Input & Craftsmanship Controls ----
handle_input:
    ; SELECT: Cycle through all 4 crafted poodles (Zero-Fallback 0..3)
    lda pad_new
    and #%00100000
    beq check_start
    inc poodle_id
    lda poodle_id
    and #$03
    sta poodle_id
    lda #$01
    sta hud_dirty
    jsr play_poodle_bark

check_start:
    ; START: Cycle Level 0 Rasta-Manor areas (Floor Foyer / Sky Ramp / Garden / Dishwasher)
    lda pad_new
    and #%00010000
    beq check_btn_a
    inc room_id
    lda room_id
    and #$03
    sta room_id
    lda #$01
    sta hud_dirty
    jsr play_room_earcon

check_btn_a:
    ; A: Standardized BOW Elegant Bark (pitch-scaled per poodle + echo)
    lda pad_new
    and #%10000000
    beq check_btn_b
    jsr play_poodle_bark

check_btn_b:
    ; B: Amplified Petting Sound + gentle rider lean (poodle head stays stable!)
    lda pad_new
    and #%01000000
    beq check_dpad
    lda #$03
    sta rider_lean
    jsr play_petting_sound

check_dpad:
    ; Decay rider lean gently
    lda rider_lean
    beq dpad_move
    lda frame_lo
    and #$07
    bne dpad_move
    dec rider_lean

dpad_move:
    lda #$00
    sta tmp0                ; moving flag

    ; RIGHT (bit 0)
    lda pad_curr
    and #%00000001
    beq check_left
    lda player_x
    cmp #$D8
    bcs check_left
    inc player_x
    lda #$01
    sta tmp0

check_left:
    ; LEFT (bit 1)
    lda pad_curr
    and #%00000010
    beq check_down
    lda player_x
    cmp #$18
    bcc check_down
    dec player_x
    lda #$01
    sta tmp0

check_down:
    ; DOWN (bit 2)
    lda pad_curr
    and #%00000100
    beq check_up
    lda player_y
    cmp #$C8
    bcs check_up
    inc player_y
    lda #$01
    sta tmp0

check_up:
    ; UP (bit 3) — clamped strictly BELOW the v0.9.9.7 HUD (Y >= $40)
    lda pad_curr
    and #%00001000
    beq gallop_check
    lda player_y
    cmp #$44
    bcc gallop_check
    dec player_y
    lda #$01
    sta tmp0

gallop_check:
    lda tmp0
    beq not_moving
    ; Trigger authentic 1-2-3 gallop cadence:
    ; Standard "A" (Abigay/Anninne-Amelia/Dymond) = 400ms = 24 frames (8 frames per beat)
    ; Standard "AA" (Abigail Marigold Kenyatta)   = 300ms = 18 frames (6 frames per beat)
    lda gallop_timer
    beq trigger_gallop_beat
    dec gallop_timer
    rts

trigger_gallop_beat:
    ldx poodle_id
    lda gallop_step_frames, x
    sta gallop_timer
    lda gallop_beat
    clc
    adc #$01
    cmp #$03
    bcc store_beat
    lda #$00
store_beat:
    sta gallop_beat
    ; Head bob oscillates smoothly by 1-2px on gallop beat
    lda gallop_beat
    sta poodle_bob
    jsr play_gallop_beat
    rts

not_moving:
    lda #$00
    sta poodle_bob
    sta gallop_timer
    rts

; ---- 2A03 APU Audio Synthesis ----

; Pitch-scaled BOW Elegant Bark + acoustic echo scheduler
play_poodle_bark:
    ldx poodle_id
    lda bark_pitch_lo, x
    sta echo_pitch_lo
    lda bark_pitch_hi, x
    sta echo_pitch_hi
    lda bark_echo_frames, x
    sta echo_timer

    lda #%10011101          ; 50% duty, env decay, volume 13
    sta $4000
    lda #%10001001          ; Downward sweep for authentic BOW inflection
    sta $4001
    lda echo_pitch_lo
    sta $4002
    lda echo_pitch_hi
    ora #%00011000          ; Length counter load
    sta $4003
    rts

; Delayed Acoustic Echo on Pulse 2 (150ms=9f for Abigay/Dymond/Abigail, 120ms=7f for Anninne-Amelia)
update_audio_echo:
    lda echo_timer
    beq echo_done
    dec echo_timer
    bne echo_done
    lda #%10010110          ; Softer echo volume
    sta $4004
    lda #%10001001
    sta $4005
    lda echo_pitch_lo
    sta $4006
    lda echo_pitch_hi
    ora #%00010000
    sta $4007
echo_done:
    rts

; 1-2-3 Gallop Hoofbeat on Triangle + Noise
play_gallop_beat:
    ldx gallop_beat
    lda gallop_tri_lo, x
    sta $400A
    lda #%00011001
    sta $400B
    lda #$84                ; Crisp triangle burst
    sta $4008
    ; Subtle ceramic hoof click on Noise channel
    lda #%00010100
    sta $400C
    lda #$03
    sta $400E
    lda #%00001000
    sta $400F
    rts

; Amplified Petting Sound on Pulse 2 + gentle soft noise
play_petting_sound:
    lda #%01011010
    sta $4004
    lda #$00
    sta $4005
    lda #$78
    sta $4006
    lda #%00010001
    sta $4007
    lda #%00010111
    sta $400C
    lda #$0C
    sta $400E
    lda #%00010000
    sta $400F
    rts

; Distinct Room Navigation Earcon for blind players
play_room_earcon:
    ldx room_id
    lda #%01011100
    sta $4004
    lda #$00
    sta $4005
    lda room_earcon_lo, x
    sta $4006
    lda room_earcon_hi, x
    ora #%00100000
    sta $4007
    rts

; ---- Update OAM Sprites (Head Stability Standardized!) ----
update_sprites:
    ; Sprite 0: Poodle Head (locked strictly to player_y - poodle_bob; unaffected by rider_lean!)
    lda player_y
    sec
    sbc poodle_bob
    sta OAM_BUF+0
    lda #$01                ; Poodle head tile (with warm dry nose mirror shine)
    sta OAM_BUF+1
    lda poodle_id           ; Palette 0..3 per crafted poodle
    sta OAM_BUF+2
    lda player_x
    clc
    adc #$08
    sta OAM_BUF+3

    ; Sprite 1: Poodle Body + 45-deg tail
    lda player_y
    clc
    adc #$04
    sec
    sbc poodle_bob
    sta OAM_BUF+4
    lda #$02
    sta OAM_BUF+5
    lda poodle_id
    sta OAM_BUF+6
    lda player_x
    sta OAM_BUF+7

    ; Sprite 2: Rider (leans forward by rider_lean without pulling down poodle head!)
    lda player_y
    sec
    sbc #$04
    clc
    adc rider_lean
    sta OAM_BUF+8
    lda #$03
    sta OAM_BUF+9
    lda poodle_id
    sta OAM_BUF+10
    lda player_x
    clc
    adc #$01
    sta OAM_BUF+11
    rts

; ---- PPU Initial Screen & Palette Loader ----
load_palettes:
    lda $2002
    lda #$3F
    sta $2006
    lda #$00
    sta $2006
    ldx #$00
pal_loop:
    lda palette_data, x
    sta $2007
    inx
    cpx #$20
    bne pal_loop
    rts

draw_initial_screen:
    ; Clear Nametable 0 ($2000..$23FF)
    lda $2002
    lda #$20
    sta $2006
    lda #$00
    sta $2006
    ldy #$04
    ldx #$00
    lda #' '
clr_nt:
    sta $2007
    inx
    bne clr_nt
    dey
    bne clr_nt

    ; ---- HUD STRICTLY ABOVE PLAY CANVAS (Rows 1..4, v0.9.9.7) ----
    ; Row 1 ($2022): Title
    lda #$20
    sta $2006
    lda #$22
    sta $2006
    ldx #$00
draw_title:
    lda str_title, x
    beq draw_hud_row3
    sta $2007
    inx
    bne draw_title

draw_hud_row3:
    ; Row 3 ($2062): Rasta-Manor constants
    lda #$20
    sta $2006
    lda #$62
    sta $2006
    ldx #$00
draw_sub:
    lda str_hud_sub, x
    beq draw_divider
    sta $2007
    inx
    bne draw_sub

draw_divider:
    ; Row 4 ($2080..$209F): Horizontal gold HUD separator bar
    lda #$20
    sta $2006
    lda #$80
    sta $2006
    ldx #$20
    lda #$01
div_loop:
    sta $2007
    dex
    bne div_loop

    ; ---- PLAY CANVAS BELOW HUD (Rows 5..28) ----
    ; Draw Level 0 Floor Foyer Pink-and-White Ceramic Checkerboard (NO RUG)
    lda #$20
    sta $2006
    lda #$A0                ; Row 5, Col 0
    sta $2006
    ldy #$00                ; row counter 0..22
row_loop:
    ldx #$00                ; col counter 0..31
col_loop:
    ; Perimeter walls on top/bottom/left/right
    cpy #$00
    beq put_wall
    cpy #$16
    beq put_wall
    cpx #$00
    beq put_wall
    cpx #$1F
    beq put_wall
    ; Sky Ramp portal (north center, rows 1..3, cols 13..18)
    cpy #$04
    bcs check_valve
    cpx #$0D
    bcc draw_tile
    cpx #$13
    bcs draw_tile
    lda #$05                ; 19.5 ft Sky Ramp chevron
    jmp write_bg_tile
check_valve:
    ; Dishwasher Hot Water Valve icon (top-right alcove)
    cpy #$03
    bne draw_tile
    cpx #$1B
    bne draw_tile
    lda #$06
    jmp write_bg_tile
draw_tile:
    ; Pink-and-white ceramic checkerboard: ((row ^ col) & 1) + 2
    tya
    stx tmp1
    eor tmp1
    and #$01
    clc
    adc #$02
    jmp write_bg_tile
put_wall:
    lda #$04
write_bg_tile:
    sta $2007
    inx
    cpx #$20
    bne col_loop
    iny
    cpy #$17
    bne row_loop

    ; Write initial dynamic HUD Row 2
    jsr write_dynamic_hud_row2
    rts

; ---- Dynamic HUD Row 2 Update (Safe in VBlank NMI) ----
write_dynamic_hud_row2:
    lda $2002
    lda #$20
    sta $2006
    lda #$42                ; Row 2, Col 2
    sta $2006

    ; Write active poodle name (12 chars)
    lda poodle_id
    asl a
    tax
    lda poodle_name_ptrs, x
    sta ptr_lo
    lda poodle_name_ptrs+1, x
    sta ptr_hi
    ldy #$00
wr_pname:
    lda (ptr_lo), y
    sta $2007
    iny
    cpy #$0C
    bne wr_pname

    lda #' '
    sta $2007
    lda #'-'
    sta $2007
    lda #' '
    sta $2007

    ; Write active Rasta-Manor room name (12 chars)
    lda room_id
    asl a
    tax
    lda room_name_ptrs, x
    sta ptr_lo
    lda room_name_ptrs+1, x
    sta ptr_hi
    ldy #$00
wr_rname:
    lda (ptr_lo), y
    sta $2007
    iny
    cpy #$0C
    bne wr_rname
    rts

; ---- 60Hz VBlank NMI Handler ----
nmi:
    pha
    txa
    pha
    tya
    pha

    ; OAM DMA transfer ($0200 -> PPU OAM)
    lda #$00
    sta $2003
    lda #>OAM_BUF
    sta $4014

    ; Update HUD Row 2 text if poodle or room changed
    lda hud_dirty
    beq skip_hud_upd
    jsr write_dynamic_hud_row2
    lda #$00
    sta hud_dirty
skip_hud_upd:

    ; Lock scroll strictly to (0, 0)
    lda $2002
    lda #$00
    sta $2005
    sta $2005

    lda #$01
    sta nmi_ready

    pla
    tay
    pla
    tax
    pla
    rti

irq:
    rti

.segment "RODATA"

; 32-byte Palette: BG0 (Deep Indigo HUD + Pink/White Ceramic Foyer), Sprites (4 Crafted Poodles)
palette_data:
    ; Background Palettes
    .byte $0F, $25, $37, $30    ; BG0: Black, Rose-Pink Ceramic, Cream-Gold, Pure White
    .byte $0F, $11, $21, $30    ; BG1: Sky Ramp Blue
    .byte $0F, $1A, $2A, $30    ; BG2: Garden Green
    .byte $0F, $16, $27, $30    ; BG3: Dishwasher Red Valve
    ; Sprite Palettes (Zero-Fallback explicit 4 crafted poodles)
    .byte $0F, $36, $27, $30    ; SPR0: Abigay Rose Kone (Apricot/Gold + Mirror-Shine Nose)
    .byte $0F, $27, $16, $30    ; SPR1: Anninne-Amelia Rose Julisus (Shiny Tan + Diamond)
    .byte $0F, $37, $28, $30    ; SPR2: Dymond Daisy Qin-Reynolds (Peach-Yellowish + Gold)
    .byte $0F, $38, $27, $30    ; SPR3: Abigail Marigold Kenyatta (Cream-Marigold)

str_title:
    .byte "POODLE RIDE ADVENTURE  L0", 0
str_hud_sub:
    .byte "HUD ABOVE  RAMP:19.5FT  ON", 0

; Zero-Fallback Poodle Names (12 chars each)
poodle_name_0: .byte "ABIGAY KONE "
poodle_name_1: .byte "ANNINNE-AMEL"
poodle_name_2: .byte "DYMOND DAISY"
poodle_name_3: .byte "ABIGAIL MAR."

poodle_name_ptrs:
    .word poodle_name_0, poodle_name_1, poodle_name_2, poodle_name_3

; Level 0 Rasta-Manor Room Names (12 chars each)
room_name_0: .byte "FLOOR FOYER "
room_name_1: .byte "SKY RAMP19.5"
room_name_2: .byte "GARDEN CHIME"
room_name_3: .byte "DISHWASH:ON "

room_name_ptrs:
    .word room_name_0, room_name_1, room_name_2, room_name_3

; Per-poodle 1-2-3 gallop frames per beat:
; Std A (400ms = 24f -> 8f per beat) for Abigay, Anninne-Amelia, Dymond
; Std AA (300ms = 18f -> 6f per beat) for Abigail Marigold Kenyatta
gallop_step_frames:
    .byte 8, 8, 8, 6

; Per-poodle BOW Bark Pulse 1 timer period (unique pitch signature per poodle)
bark_pitch_lo:
    .byte $9A, $7E, $B8, $88
bark_pitch_hi:
    .byte $00, $00, $00, $00

; Per-poodle Echo Delay in NTSC 60Hz frames:
; 150ms = 9 frames (Abigay, Dymond, Abigail), 120ms = 7 frames (Anninne-Amelia)
bark_echo_frames:
    .byte 9, 7, 9, 9

; 1-2-3 Gallop Triangle Pitch Sequence
gallop_tri_lo:
    .byte $D4, $B8, $E8

; Distinct Musical Earcons per Room
room_earcon_lo:
    .byte $A8, $70, $54, $D2
room_earcon_hi:
    .byte $01, $01, $00, $01

.segment "VECTORS"
    .word nmi
    .word reset
    .word irq

.segment "CHARS"
    .incbin "chr_data.bin"

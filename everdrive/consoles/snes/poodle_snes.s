; @license SPDX-License-Identifier: GPL-3.0-or-later
; Poodle Ride Adventure — Pure 65C816 Native SNES ROM (FXPak Pro / SD2SNES)
; Version 0.9.9.9.3 — Zero HTML, Zero JavaScript, Pure Ricoh 5A22 + Sony SPC700 Machine Code
;
; Craftsmanship Invariants Preserved:
;   - Visual HUD strictly ABOVE playfield canvas (v0.9.9.7, BG1 rows 1..4)
;   - Level 0 Rasta-Manor Floor Foyer pink-and-white ceramic tiles (no rug)
;   - 19.5 ft Sky Ramp, Garden (North Wind Chimes / South Subway), Dishwasher Room (Hot Water ON)
;   - Zero-Fallback explicit entries for all 4 crafted poodles (Abigay, Anninne-Amelia, Dymond, Abigail)
;   - Authentic 1-2-3 gallop cadences (400ms=24f Std A, 300ms=18f Std AA) & BOW barks via Sony SPC700 DSP

.p816
.smart

.segment "ZEROPAGE"
nmi_flag:       .res 1
frame_lo:       .res 1
pad_lo:         .res 1
pad_hi:         .res 1
pad_prev_lo:    .res 1
pad_prev_hi:    .res 1
pad_new_lo:     .res 1
pad_new_hi:     .res 1
poodle_id:      .res 1
room_id:        .res 1
player_x:       .res 1
player_y:       .res 1
rider_lean:     .res 1
poodle_bob:     .res 1
gallop_timer:   .res 1
gallop_beat:    .res 1
echo_timer:     .res 1
echo_pitch_lo:  .res 1
echo_pitch_hi:  .res 1
spc_seq:        .res 1
hud_dirty:      .res 1
tmp0:           .res 2
tmp1:           .res 2

.segment "BSS"
oam_buf:        .res 544    ; 512 bytes low OAM + 32 bytes high OAM

SPC_DRIVER_LEN = 108        ; Exact byte length of spc_driver_code (verified by .assert below)

.segment "CODE"

reset:
    sei
    clc
    xce                     ; Switch from 6502 emulation to native 65C816 mode
    rep #$10                ; 16-bit X, Y
    sep #$20                ; 8-bit A
    .i16
    .a8

    ldx #$1FFF
    txs                     ; Stack at $01:$1FFF (WRAM bank 0)
    lda #$00
    pha
    plb                     ; Data bank = $00
    rep #$20
    .a16
    lda #$0000
    tcd                     ; Direct page = $0000
    sep #$20
    .a8

    ; Force blank & reset S-PPU registers
    lda #$80
    sta $2100
    stz $4200               ; Disable NMI / IRQ / auto-joypad
    stz $420B               ; Disable DMA
    stz $420C               ; Disable HDMA

    ldx #$0001
clear_ppu_regs:
    stz $2100, x
    inx
    cpx #$0034
    bne clear_ppu_regs

    ; Clear Zero Page and OAM buffer
    ldx #$0000
clear_zp:
    stz $00, x
    inx
    cpx #$0080
    bne clear_zp

    ldx #$0000
clear_oam:
    lda #$F0
    sta oam_buf, x
    inx
    cpx #$0200
    bne clear_oam
    ldx #$0200
clear_oam_hi:
    stz oam_buf, x
    inx
    cpx #$0220
    bne clear_oam_hi

    ; Upload Sony SPC700 Native DSP Sound Driver over $2140..$2143
    jsr spc_upload_driver

    ; Configure S-PPU Mode 1: BG1 tilemap at VRAM $4000, BG1 tiles at VRAM $0000, OBJ at VRAM $0000
    lda #$01
    sta $2105               ; BG Mode 1 (BG1/BG2 4bpp)
    lda #$40
    sta $2107               ; BG1 Tilemap VRAM $4000 (32x32)
    lda #$00
    sta $210B               ; BG1/BG2 Chr base $0000
    lda #$00
    sta $2101               ; OBJ size 8x8/16x16, name base $0000

    ; DMA 8 KiB 4bpp tiles from Bank $01:$8000 -> VRAM $0000
    lda #$80
    sta $2115               ; VRAM increment after high byte write
    ldx #$0000
    stx $2116               ; VRAM word address $0000
    lda #$01
    sta $4300               ; 2-reg write once ($2118/$2119)
    lda #$18
    sta $4301               ; Target $2118 (VMDATAL)
    ldx #$8000              ; TILES segment starts at LoROM Bank $01:$8000
    stx $4302
    lda #$01
    sta $4304
    ldx #$2000              ; 8,192 bytes
    stx $4305
    lda #$01
    sta $420B               ; Trigger DMA channel 0

    ; Load 15-bit BGR555 CGRAM Palettes (BG0 + OBJ 0..3)
    jsr load_cgram_palettes

    ; Initialize Level 0 Rasta-Manor State (Abigay Rose Kone, Floor Foyer)
    stz poodle_id
    stz room_id
    lda #$78
    sta player_x
    lda #$88
    sta player_y
    lda #$01
    sta hud_dirty
    sta spc_seq

    ; Build initial BG1 Tilemap (HUD strictly ABOVE Play Canvas v0.9.9.7)
    jsr draw_initial_bg1
    jsr update_oam_sprites
    jsr dma_oam_to_ppu

    ; Enable BG1 + OBJ on main screen ($212C = $11), unblank screen ($2100 = $0F)
    lda #$11
    sta $212C
    lda #$0F
    sta $2100

    ; Enable VBlank NMI + Auto-Joypad Read ($4200 = $81)
    lda #$81
    sta $4200

    ; Play welcoming BOW bark on Sony SPC700 DSP
    jsr play_poodle_bark

; ---- Main 60Hz Native 65C816 Loop ----
main_loop:
    wai                     ; Sleep until VBlank NMI (cycle-efficient hardware sync)
    lda nmi_flag
    beq main_loop
    stz nmi_flag

    inc frame_lo
    jsr read_snes_joypad
    jsr handle_input
    jsr update_audio_echo
    jsr update_oam_sprites
    jmp main_loop

; ---- Read Auto-Joypad ($4218/$4219) ----
; pad_hi ($4219): B(7) Y(6) SELECT(5) START(4) UP(3) DOWN(2) LEFT(1) RIGHT(0)
; pad_lo ($4218): A(7) X(6) L(5) R(4)
read_snes_joypad:
wait_joy:
    lda $4212
    and #$01
    bne wait_joy

    lda pad_lo
    sta pad_prev_lo
    lda pad_hi
    sta pad_prev_hi

    lda $4218
    sta pad_lo
    lda $4219
    sta pad_hi

    lda pad_prev_lo
    eor #$FF
    and pad_lo
    sta pad_new_lo

    lda pad_prev_hi
    eor #$FF
    and pad_hi
    sta pad_new_hi
    rts

; ---- Handle Input ----
handle_input:
    ; SELECT: Cycle all 4 crafted poodles (Zero-Fallback)
    lda pad_new_hi
    and #%00100000
    beq chk_start
    inc poodle_id
    lda poodle_id
    and #$03
    sta poodle_id
    lda #$01
    sta hud_dirty
    jsr play_poodle_bark

chk_start:
    ; START: Cycle Level 0 Rasta-Manor Rooms
    lda pad_new_hi
    and #%00010000
    beq chk_bark
    inc room_id
    lda room_id
    and #$03
    sta room_id
    lda #$01
    sta hud_dirty
    jsr play_room_earcon

chk_bark:
    ; A ($4218 bit 7) or B ($4219 bit 7): Pitch-scaled BOW Elegant Bark + Echo
    lda pad_new_lo
    and #%10000000
    bne do_bark
    lda pad_new_hi
    and #%10000000
    beq chk_pet
do_bark:
    jsr play_poodle_bark

chk_pet:
    ; Y ($4219 bit 6) or X ($4218 bit 6): Petting Sound + Rider Lean (Head Stays Stable!)
    lda pad_new_hi
    and #%01000000
    bne do_pet
    lda pad_new_lo
    and #%01000000
    beq decay_lean
do_pet:
    lda #$03
    sta rider_lean
    jsr play_petting_sound

decay_lean:
    lda rider_lean
    beq move_dpad
    lda frame_lo
    and #$07
    bne move_dpad
    dec rider_lean

move_dpad:
    stz tmp0

    ; RIGHT
    lda pad_hi
    and #%00000001
    beq chk_left
    lda player_x
    cmp #$D8
    bcs chk_left
    inc player_x
    lda #$01
    sta tmp0

chk_left:
    ; LEFT
    lda pad_hi
    and #%00000010
    beq chk_down
    lda player_x
    cmp #$18
    bcc chk_down
    dec player_x
    lda #$01
    sta tmp0

chk_down:
    ; DOWN
    lda pad_hi
    and #%00000100
    beq chk_up
    lda player_y
    cmp #$C4
    bcs chk_up
    inc player_y
    lda #$01
    sta tmp0

chk_up:
    ; UP — clamped strictly BELOW the v0.9.9.7 HUD (Y >= $44)
    lda pad_hi
    and #%00001000
    beq gallop_logic
    lda player_y
    cmp #$44
    bcc gallop_logic
    dec player_y
    lda #$01
    sta tmp0

gallop_logic:
    lda tmp0
    beq stop_gallop
    lda gallop_timer
    beq fire_gallop
    dec gallop_timer
    rts

fire_gallop:
    rep #$20
    lda poodle_id
    and #$00FF
    tax
    sep #$20
    lda gallop_step_frames, x
    sta gallop_timer
    lda gallop_beat
    inc a
    cmp #$03
    bcc save_beat
    lda #$00
save_beat:
    sta gallop_beat
    sta poodle_bob
    jsr play_gallop_beat
    rts

stop_gallop:
    stz poodle_bob
    stz gallop_timer
    rts

; ---- Sony SPC700 IPL Upload & Audio Trigger Protocol ----
spc_upload_driver:
    ; Wait for Sony SPC700 IPL ready signature ($AA in $2140, $BB in $2141)
wait_spc_ready:
    lda $2140
    cmp #$AA
    bne wait_spc_ready
    lda $2141
    cmp #$BB
    bne wait_spc_ready

    ; Upload Block 1: BRR looping waveform at APU RAM $0400 (9 bytes)
    ldx #$0400
    stx $2142
    lda #$01
    sta $2141
    lda #$CC
    sta $2140
wait_b1_ack:
    lda $2140
    cmp #$CC
    bne wait_b1_ack

    ldy #$0000
send_b1:
    lda spc_brr_wave, y
    sta $2141
    tya
    sta $2140
wait_b1_byte:
    cmp $2140
    bne wait_b1_byte
    iny
    cpy #$0009
    bne send_b1

    ; Upload Block 2: Sample Directory DIR at APU RAM $0500 (4 bytes)
    ldx #$0500
    stx $2142
    lda #$01
    sta $2141
    tya
    clc
    adc #$02
    ora #$01
    sta $2140
wait_b2_ack:
    cmp $2140
    bne wait_b2_ack

    ldy #$0000
send_b2:
    lda spc_dir_table, y
    sta $2141
    tya
    sta $2140
wait_b2_byte:
    cmp $2140
    bne wait_b2_byte
    iny
    cpy #$0004
    bne send_b2

    ; Upload Block 3: Native SPC700 DSP Sound Driver at APU RAM $0200
    ldx #$0200
    stx $2142
    lda #$01
    sta $2141
    tya
    clc
    adc #$02
    ora #$01
    sta $2140
wait_b3_ack:
    cmp $2140
    bne wait_b3_ack

    ldy #$0000
send_b3:
    lda spc_driver_code, y
    sta $2141
    tya
    sta $2140
wait_b3_byte:
    cmp $2140
    bne wait_b3_byte
    iny
    cpy #SPC_DRIVER_LEN
    bne send_b3

    ; Start execution at $0200
    ldx #$0200
    stx $2142
    stz $2141
    tya
    clc
    adc #$02
    ora #$01
    sta $2140
wait_exec_ack:
    cmp $2140
    bne wait_exec_ack
    rts

; Trigger a note on Sony S-DSP Voice 0 (A=pitch_lo, X_lo=pitch_hi, Y_lo=volume)
spc_trigger_note:
    sta $2141               ; CPUIO1 = pitch lo
    txa
    sta $2142               ; CPUIO2 = pitch hi
    tya
    sta $2143               ; CPUIO3 = volume
    inc spc_seq
    lda spc_seq
    bne send_seq
    inc spc_seq
    lda spc_seq
send_seq:
    sta $2140               ; CPUIO0 = new sequence number
    rts

play_poodle_bark:
    rep #$20
    lda poodle_id
    and #$00FF
    tax
    sep #$20
    lda bark_pitch_lo, x
    sta echo_pitch_lo
    lda bark_pitch_hi, x
    sta echo_pitch_hi
    lda bark_echo_frames, x
    sta echo_timer
    rep #$20
    lda echo_pitch_hi
    and #$00FF
    tax
    sep #$20
    lda echo_pitch_lo
    ldy #$0074              ; Crisp BOW bark volume
    jsr spc_trigger_note
    rts

update_audio_echo:
    lda echo_timer
    beq spc_echo_done
    dec echo_timer
    bne spc_echo_done
    rep #$20
    lda echo_pitch_hi
    and #$00FF
    tax
    sep #$20
    lda echo_pitch_lo
    ldy #$0034              ; Acoustic echo reflection volume
    jsr spc_trigger_note
spc_echo_done:
    rts

play_gallop_beat:
    rep #$20
    lda gallop_beat
    and #$00FF
    tax
    sep #$20
    lda gallop_pitch_lo, x
    ldx #$0004
    ldy #$0050
    jsr spc_trigger_note
    rts

play_petting_sound:
    lda #$60
    ldx #$000B
    ldy #$0068              ; Amplified warm petting harmonic
    jsr spc_trigger_note
    rts

play_room_earcon:
    rep #$20
    lda room_id
    and #$00FF
    tax
    sep #$20
    lda room_pitch_hi, x
    sta tmp0
    lda room_pitch_lo, x
    sta tmp1
    rep #$20
    lda tmp0
    and #$00FF
    tax
    sep #$20
    lda tmp1
    ldy #$0060
    jsr spc_trigger_note
    rts

; ---- OAM Sprite Builder (Standardized Head Stability!) ----
update_oam_sprites:
    ; Sprite 0: Poodle Head (locked to player_y - poodle_bob; independent of rider_lean!)
    lda player_x
    clc
    adc #$08
    sta oam_buf+0
    lda player_y
    sec
    sbc poodle_bob
    sta oam_buf+1
    lda #$80                ; Poodle head w/ warm dry nose mirror shine
    sta oam_buf+2
    lda poodle_id
    asl a
    ora #$30                ; Priority 3, OBJ palette = poodle_id
    sta oam_buf+3

    ; Sprite 1: Poodle Body + 45-deg tail
    lda player_x
    sta oam_buf+4
    lda player_y
    clc
    adc #$04
    sec
    sbc poodle_bob
    sta oam_buf+5
    lda #$81
    sta oam_buf+6
    lda poodle_id
    asl a
    ora #$30
    sta oam_buf+7

    ; Sprite 2: Rider (leans forward by rider_lean while poodle head remains majestic!)
    lda player_x
    clc
    adc #$01
    sta oam_buf+8
    lda player_y
    sec
    sbc #$04
    clc
    adc rider_lean
    sta oam_buf+9
    lda #$82
    sta oam_buf+10
    lda poodle_id
    asl a
    ora #$30
    sta oam_buf+11
    rts

dma_oam_to_ppu:
    stz $2102
    stz $2103
    lda #$00
    sta $4300
    lda #$04
    sta $4301               ; $2104 OAMDATA
    ldx #oam_buf
    stx $4302
    lda #$00
    sta $4304
    ldx #$0220              ; 544 bytes
    stx $4305
    lda #$01
    sta $420B
    rts

; ---- CGRAM 15-bit BGR555 Palettes ----
load_cgram_palettes:
    stz $2121
    ldx #$0000
cgram_bg_loop:
    lda cgram_bg_pal, x
    sta $2122
    inx
    cpx #$0020
    bne cgram_bg_loop

    lda #$80                ; OBJ Palette 0 starts at CGRAM index 128
    sta $2121
    ldx #$0000
cgram_obj_loop:
    lda cgram_obj_pal, x
    sta $2122
    inx
    cpx #$0080
    bne cgram_obj_loop
    rts

; ---- Initial BG1 Tilemap Builder (HUD ABOVE Play Canvas v0.9.9.7) ----
draw_initial_bg1:
    lda #$80
    sta $2115
    ldx #$4000
    stx $2116

    ; Clear 32x32 tilemap with spaces
    ldx #$0400
clr_bg1:
    lda #' '
    sta $2118
    stz $2119
    dex
    bne clr_bg1

    ; Row 1 ($4022): Title
    ldx #$4022
    stx $2116
    ldy #$0000
wr_title:
    lda str_title, y
    beq wr_sub_start
    sta $2118
    lda #$20                ; High priority HUD text
    sta $2119
    iny
    bra wr_title

wr_sub_start:
    ; Row 3 ($4062): Protected constants
    ldx #$4062
    stx $2116
    ldy #$0000
wr_sub:
    lda str_hud_sub, y
    beq wr_div_start
    sta $2118
    lda #$20
    sta $2119
    iny
    bra wr_sub

wr_div_start:
    ; Row 4 ($4080): Gold HUD Divider Bar
    ldx #$4080
    stx $2116
    ldy #$0020
wr_div:
    lda #$01
    sta $2118
    lda #$20
    sta $2119
    dey
    bne wr_div

    ; Rows 5..27 ($40A0..$437F): Level 0 Floor Foyer Pink-and-White Ceramic Tiles (NO RUG)
    ldx #$40A0
    stx $2116
    ldy #$0000              ; row 0..22
bg_row:
    ldx #$0000              ; col 0..31
bg_col:
    cpy #$0000
    beq bg_wall
    cpy #$0016
    beq bg_wall
    cpx #$0000
    beq bg_wall
    cpx #$001F
    beq bg_wall
    ; 19.5 ft Sky Ramp portal (top center)
    cpy #$0004
    bcs bg_chk_valve
    cpx #$000D
    bcc bg_floor
    cpx #$0013
    bcs bg_floor
    lda #$05
    bra bg_emit
bg_chk_valve:
    ; Dishwasher Hot Water Valve (top right)
    cpy #$0003
    bne bg_floor
    cpx #$001B
    bne bg_floor
    lda #$06
    bra bg_emit
bg_floor:
    tya
    stx tmp1
    eor tmp1
    and #$01
    clc
    adc #$02
    bra bg_emit
bg_wall:
    lda #$04
bg_emit:
    sta $2118
    stz $2119
    inx
    cpx #$0020
    bne bg_col
    iny
    cpy #$0017
    bne bg_row

    jsr write_hud_row2
    rts

; ---- Dynamic HUD Row 2 Update (Safe in VBlank NMI) ----
write_hud_row2:
    lda #$80
    sta $2115
    ldx #$4042              ; Row 2, Col 2
    stx $2116

    ; Active Poodle Name (12 chars)
    lda poodle_id
    asl a
    asl a
    asl a                   ; * 8
    clc
    adc poodle_id
    adc poodle_id
    adc poodle_id
    adc poodle_id           ; * 12
    sta tmp0
    rep #$20
    lda tmp0
    and #$00FF
    tax
    sep #$20
    ldy #$000C
hud_p_loop:
    lda poodle_names, x
    sta $2118
    lda #$20
    sta $2119
    inx
    dey
    bne hud_p_loop

    lda #' '
    sta $2118
    lda #$20
    sta $2119
    lda #'-'
    sta $2118
    lda #$20
    sta $2119
    lda #' '
    sta $2118
    lda #$20
    sta $2119

    ; Active Room Name (12 chars)
    lda room_id
    asl a
    asl a
    asl a
    clc
    adc room_id
    adc room_id
    adc room_id
    adc room_id             ; * 12
    sta tmp0
    rep #$20
    lda tmp0
    and #$00FF
    tax
    sep #$20
    ldy #$000C
hud_r_loop:
    lda room_names, x
    sta $2118
    lda #$20
    sta $2119
    inx
    dey
    bne hud_r_loop
    rts

; ---- VBlank NMI Handler ----
nmi:
    rep #$30
    pha
    phx
    phy
    sep #$20
    .a8
    .i16

    lda $4210               ; Acknowledge NMI
    jsr dma_oam_to_ppu

    lda hud_dirty
    beq nmi_skip_hud
    jsr write_hud_row2
    stz hud_dirty
nmi_skip_hud:
    lda #$01
    sta nmi_flag

    rep #$30
    ply
    plx
    pla
    rti

irq:
    rti

.segment "RODATA"

str_title:
    .byte "POODLE RIDE ADVENTURE  L0", 0
str_hud_sub:
    .byte "HUD ABOVE  RAMP:19.5FT  ON", 0

poodle_names:
    .byte "ABIGAY KONE "
    .byte "ANNINNE-AMEL"
    .byte "DYMOND DAISY"
    .byte "ABIGAIL MAR."

room_names:
    .byte "FLOOR FOYER "
    .byte "SKY RAMP19.5"
    .byte "GARDEN CHIME"
    .byte "DISHWASH:ON "

gallop_step_frames:
    .byte 8, 8, 8, 6        ; 400ms (24f) Std A vs 300ms (18f) Std AA (Abigail)

bark_pitch_lo:
    .byte $40, $C0, $00, $90
bark_pitch_hi:
    .byte $0B, $0D, $09, $0C
bark_echo_frames:
    .byte 9, 7, 9, 9        ; 150ms (9f) vs 120ms (7f for Anninne-Amelia)

gallop_pitch_lo:
    .byte $40, $A0, $10

room_pitch_lo:
    .byte $00, $80, $40, $C0
room_pitch_hi:
    .byte $07, $0A, $0E, $06

; 15-bit BGR555 Background Palette (Deep Royal Indigo HUD + Pink/White Ceramic Foyer)
cgram_bg_pal:
    .word $1843             ; 0: Deep Indigo background
    .word $7FFF             ; 1: Crisp Pure White
    .word $561F             ; 2: Warm Pink Ceramic Tile
    .word $6B3F             ; 3: Light Rose Ceramic Highlight
    .word $5AD6             ; 4: Cool Grout Gray
    .word $294A             ; 5: Manor Stone Dark
    .word $02DF             ; 6: Gold HUD Divider
    .word $23FF             ; 7: Bright Gold Highlight
    .word $39CE             ; 8: Manor Brick
    .word $6526             ; 9: Sky Ramp Royal Blue
    .word $7E90             ; 10: Sky Ramp Cyan Accent
    .word $041F             ; 11: Dishwasher Red Hot Water Valve
    .word $1264             ; 12: Garden Emerald Lawn
    .word $2368             ; 13: Garden Highlight
    .word $03E0             ; 14: Emerald Accent
    .word $7FFF             ; 15: White

; 15-bit BGR555 OBJ Palettes (4 explicit crafted poodles — Zero-Fallback)
cgram_obj_pal:
    ; OBJ0: Abigay Rose Kone (Apricot/Gold + Mirror-Shine Nose)
    .word $0000, $7FFF, $369F, $575F, $02DF, $18C7, $0000, $0000
    .word $0000, $0000, $0000, $0000, $0000, $0000, $0000, $0000
    ; OBJ1: Anninne-Amelia Rose Julisus (Shiny Tan + Diamond Charm)
    .word $0000, $7FFF, $2A3A, $4B3E, $7F98, $1465, $0000, $0000
    .word $0000, $0000, $0000, $0000, $0000, $0000, $0000, $0000
    ; OBJ2: Dymond Daisy Qin-Reynolds (Peach-Yellowish + Gold)
    .word $0000, $7FFF, $3B3F, $4BFF, $035F, $1CE8, $0000, $0000
    .word $0000, $0000, $0000, $0000, $0000, $0000, $0000, $0000
    ; OBJ3: Abigail Marigold Kenyatta (Cream-Marigold)
    .word $0000, $7FFF, $4B7F, $63BF, $02DF, $2109, $0000, $0000
    .word $0000, $0000, $0000, $0000, $0000, $0000, $0000, $0000

; ---- Sony SPC700 Native Sound Assets & Machine Code ----
; 9-byte looping BRR harmonic waveform ($0400)
spc_brr_wave:
    .byte $03, $36, $77, $63, $0D, $A9, $9A, $D0, $00

; DIR table ($0500): Source 0 start=$0400, loop=$0400
spc_dir_table:
    .word $0400, $0400

; Verified Sony SPC700 native machine code (loaded at APU RAM $0200):
; Initializes S-DSP Voice 0 and listens on $F4..$F7 for pitch/volume triggers.
spc_driver_code:
    ; Init DSP FLG ($6C=$20), MVOLL ($0C=$7F), MVOLR ($1C=$7F), DIR ($5D=$05)
    .byte $8F, $6C, $F2, $8F, $20, $F3
    .byte $8F, $0C, $F2, $8F, $7F, $F3
    .byte $8F, $1C, $F2, $8F, $7F, $F3
    .byte $8F, $5D, $F2, $8F, $05, $F3
    ; Init Voice 0: SRCN ($04=$00), ADSR1 ($05=$8F), ADSR2 ($06=$2A)
    .byte $8F, $04, $F2, $8F, $00, $F3
    .byte $8F, $05, $F2, $8F, $8F, $F3
    .byte $8F, $06, $F2, $8F, $2A, $F3
    ; Clear prev_seq ($00 = 0)
    .byte $8F, $00, $00
    ; loop_wait (offset +45):
    .byte $E4, $F4                  ; MOV A, $F4 (CPUIO0)
    .byte $64, $00                  ; CMP A, $00 (prev_seq)
    .byte $F0, $FA                  ; BEQ -6 (back to MOV A, $F4)
    .byte $C4, $00                  ; MOV $00, A
    .byte $C4, $F4                  ; MOV $F4, A (ack)
    ; Pitch lo ($F5 -> DSP $02)
    .byte $8F, $02, $F2, $E4, $F5, $C4, $F3
    ; Pitch hi ($F6 -> DSP $03)
    .byte $8F, $03, $F2, $E4, $F6, $C4, $F3
    ; Volume ($F7 -> DSP $00 & $01)
    .byte $8F, $00, $F2, $E4, $F7, $C4, $F3
    .byte $8F, $01, $F2, $E4, $F7, $C4, $F3
    ; Key-Off Voice 0 ($5C=$01), short settle loop, Key-On Voice 0 ($4C=$01)
    .byte $8F, $5C, $F2, $8F, $01, $F3
    .byte $CD, $20                  ; MOV X, #$20
    .byte $1D, $D0, $FD             ; DEC X / BNE -3
    .byte $8F, $5C, $F2, $8F, $00, $F3
    .byte $8F, $4C, $F2, $8F, $01, $F3
    ; Branch back to loop_wait (-63 bytes = $C1)
    .byte $2F, $C1
spc_driver_end:
.assert (spc_driver_end - spc_driver_code) = SPC_DRIVER_LEN, error, "SPC driver length mismatch"

.segment "SNESHEADER"
    .byte "POODLE RIDE ADVENTURE"   ; $FFC0..$FFD4 (21 bytes exact)
    .byte $20                       ; $FFD5: LoROM SlowROM
    .byte $00                       ; $FFD6: ROM only
    .byte $07                       ; $FFD7: 128 KiB ROM
    .byte $00                       ; $FFD8: 0 KiB RAM
    .byte $01                       ; $FFD9: North America NTSC
    .byte $33                       ; $FFDA: Extended header
    .byte $00                       ; $FFDB: Version 0
    .word $FFFF                     ; $FFDC: Complement (patched by pra-everdrive-tool)
    .word $0000                     ; $FFDE: Checksum   (patched by pra-everdrive-tool)
    ; Native 65C816 vectors ($FFE0..$FFEF)
    .word $0000, $0000              ; Unused
    .word irq                       ; COP
    .word irq                       ; BRK
    .word irq                       ; ABORT
    .word nmi                       ; Native NMI
    .word $0000                     ; Unused
    .word irq                       ; Native IRQ
    ; Emulation 6502 vectors ($FFF0..$FFFF)
    .word $0000, $0000              ; Unused
    .word irq                       ; COP
    .word $0000                     ; Unused
    .word irq                       ; ABORT
    .word nmi                       ; Emulation NMI
    .word reset                     ; Emulation RESET ($FFFC)
    .word irq                       ; Emulation IRQ/BRK

.segment "TILES"
snes_tiles_data:
    .incbin "snes_tiles.bin"

/* @license SPDX-License-Identifier: GPL-3.0-or-later
 * Poodle Ride Adventure — Sega Mega Drive / Genesis 68000 Boot & Header
 * Includes 68K Exception Vectors, SEGA MEGA DRIVE Header, and TMSS ($A14000) Unlock.
 */

    .section .vectors, "a"
    .long 0x01000000            /* 00: Initial Stack Pointer (top of 64 KiB 68K RAM) */
    .long _start                /* 01: Initial Program Counter (Reset) */
    .long ignore_isr            /* 02: Bus Error */
    .long ignore_isr            /* 03: Address Error */
    .long ignore_isr            /* 04: Illegal Instruction */
    .long ignore_isr            /* 05: Division by Zero */
    .long ignore_isr            /* 06: CHK */
    .long ignore_isr            /* 07: TRAPV */
    .long ignore_isr            /* 08: Privilege Violation */
    .long ignore_isr            /* 09: Trace */
    .long ignore_isr            /* 10: Line 1010 */
    .long ignore_isr            /* 11: Line 1111 */
    .rept 12
    .long ignore_isr            /* 12..23: Reserved */
    .endr
    .long ignore_isr            /* 24: Spurious Interrupt */
    .long ignore_isr            /* 25: Level 1 */
    .long ignore_isr            /* 26: Level 2 (External) */
    .long ignore_isr            /* 27: Level 3 */
    .long ignore_isr            /* 28: Level 4 (HBlank) */
    .long ignore_isr            /* 29: Level 5 */
    .long vblank_isr            /* 30: Level 6 (VBlank) */
    .long ignore_isr            /* 31: Level 7 (NMI) */
    .rept 32
    .long ignore_isr            /* 32..63: TRAP / User Vectors */
    .endr

    .section .header, "a"
    .ascii "SEGA MEGA DRIVE "                                 /* 0x0100 (16B) */
    .ascii "(C)PRA  2026.JAN"                                 /* 0x0110 (16B) */
    .ascii "POODLE RIDE ADVENTURE                           " /* 0x0120 (48B) Domestic */
    .ascii "POODLE RIDE ADVENTURE                           " /* 0x0150 (48B) Overseas */
    .ascii "GM PRA09993-00"                                   /* 0x0180 (14B) Serial */
    .word  0x0000                                             /* 0x018E (2B)  Checksum (patched) */
    .ascii "J               "                                 /* 0x0190 (16B) I/O */
    .long  0x00000000                                         /* 0x01A0 (4B)  ROM Start */
    .long  0x0000FFFF                                         /* 0x01A4 (4B)  ROM End (patched) */
    .long  0x00FF0000                                         /* 0x01A8 (4B)  RAM Start */
    .long  0x00FFFFFF                                         /* 0x01AC (4B)  RAM End */
    .ascii "                                                                " /* 0x01B0..0x01EF (64B) */
    .ascii "JUE             "                                 /* 0x01F0 (16B) Universal Region */

    .section .text
    .global _start
    .global vblank_counter
    .extern main
    .extern _etext
    .extern _sdata
    .extern _edata
    .extern _sbss
    .extern _ebss

_start:
    move.w  #0x2700, %sr        /* Disable interrupts during boot */

    /* TMSS hardware security unlock for Model 1 VA6+, Model 2, Model 3, Mega EverDrive */
    move.b  0x00A10001, %d0
    andi.b  #0x0F, %d0
    beq.s   skip_tmss
    move.l  #0x53454741, 0x00A14000 /* Write "SEGA" to TMSS register */
skip_tmss:

    /* Request Z80 Bus & Release Z80 Reset so 68K can drive YM2612 Channel 6 DAC cleanly */
    move.w  #0x0100, 0x00A11100
    move.w  #0x0100, 0x00A11200
wait_z80:
    btst    #0, 0x00A11100
    bne.s   wait_z80

    /* Copy initialized .data from ROM to 68K RAM */
    lea     _etext, %a0
    lea     _sdata, %a1
    lea     _edata, %a2
copy_data:
    cmpa.l  %a2, %a1
    bge.s   zero_bss_init
    move.l  (%a0)+, (%a1)+
    bra.s   copy_data

    /* Zero .bss in 68K RAM */
zero_bss_init:
    lea     _sbss, %a0
    lea     _ebss, %a1
zero_bss:
    cmpa.l  %a1, %a0
    bge.s   enter_main
    clr.l   (%a0)+
    bra.s   zero_bss

enter_main:
    move.w  #0x2000, %sr        /* Enable VBlank interrupts */
    jsr     main
halt_loop:
    bra.s   halt_loop

vblank_isr:
    addq.l  #1, vblank_counter
    rte

ignore_isr:
    rte

    .section .bss, "aw", @nobits
    .align 4
vblank_counter:
    .space 4

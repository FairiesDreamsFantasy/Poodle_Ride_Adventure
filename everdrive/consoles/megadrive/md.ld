/* @license SPDX-License-Identifier: GPL-3.0-or-later */
/* Poodle Ride Adventure — Motorola 68000 Sega Mega Drive Linker Script */

OUTPUT_ARCH(m68k)
ENTRY(_start)

MEMORY {
    ROM (rx) : ORIGIN = 0x00000000, LENGTH = 0x00400000
    RAM (rw) : ORIGIN = 0x00FF0000, LENGTH = 0x00010000
}

SECTIONS {
    .vectors 0x00000000 : {
        KEEP(*(.vectors))
    } > ROM

    .header 0x00000100 : {
        KEEP(*(.header))
    } > ROM

    .text 0x00000200 : {
        *(.text*)
        *(.rodata*)
        . = ALIGN(4);
        _etext = .;
    } > ROM

    _data_lma = LOADADDR(.data);
    .data : AT(_etext) {
        _sdata = .;
        *(.data*)
        . = ALIGN(4);
        _edata = .;
    } > RAM

    .bss (NOLOAD) : {
        _sbss = .;
        *(.bss*)
        *(COMMON)
        . = ALIGN(4);
        _ebss = .;
    } > RAM

    /DISCARD/ : {
        *(.comment)
        *(.note*)
        *(.eh_frame*)
        *(.gnu*)
    }
}

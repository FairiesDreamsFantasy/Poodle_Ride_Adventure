# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — SNES FXPak Pro / SD2SNES Pure 65C816 Makefile

CA65 ?= ca65
LD65 ?= ld65
PYTHON3 ?= python3
ROM := Poodle_Ride_Adventure_SNES.sfc

.PHONY: all clean

all: $(ROM)

snes_tiles.bin: snes_tiles.py
	$(PYTHON3) snes_tiles.py snes_tiles.bin

poodle_snes.o: poodle_snes.s snes_tiles.bin
	$(CA65) --cpu 65816 poodle_snes.s -o poodle_snes.o

$(ROM): poodle_snes.o snes.cfg
	$(LD65) -C snes.cfg poodle_snes.o -o $(ROM)

clean:
	rm -f snes_tiles.bin poodle_snes.o $(ROM)

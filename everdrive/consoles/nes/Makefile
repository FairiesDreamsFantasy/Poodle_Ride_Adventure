# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — NES EverDrive N8 / Pro Pure 6502 Makefile

CA65 ?= ca65
LD65 ?= ld65
PYTHON3 ?= python3
ROM := Poodle_Ride_Adventure_NES.nes

.PHONY: all clean

all: $(ROM)

chr_data.bin: chr_tiles.py
	$(PYTHON3) chr_tiles.py chr_data.bin

poodle_nes.o: poodle_nes.s chr_data.bin
	$(CA65) --cpu 6502 poodle_nes.s -o poodle_nes.o

$(ROM): poodle_nes.o nes.cfg
	$(LD65) -C nes.cfg poodle_nes.o -o $(ROM)

clean:
	rm -f chr_data.bin poodle_nes.o $(ROM)

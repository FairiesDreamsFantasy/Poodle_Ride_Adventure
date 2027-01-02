# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Sega Mega Drive / Genesis (Motorola 68000) Makefile

M68K_CC ?= m68k-linux-gnu-gcc
M68K_OBJCOPY ?= m68k-linux-gnu-objcopy
PYTHON3 ?= python3
CFLAGS := -m68000 -O2 -Wall -Wextra -ffreestanding -nostdlib -fno-builtin -fno-pic -fno-pie -fno-stack-protector -fno-tree-loop-distribute-patterns
LDFLAGS := -m68000 -nostdlib -no-pie -Wl,--build-id=none
ROM := Poodle_Ride_Adventure_MegaDrive.bin

.PHONY: all clean

all: $(ROM)

voice_pcm.h: gen_pcm_voice.sh
	bash gen_pcm_voice.sh voice_pcm.h

boot.o: boot.s
	$(M68K_CC) $(CFLAGS) -c boot.s -o boot.o

main.o: main.c voice_pcm.h
	$(M68K_CC) $(CFLAGS) -c main.c -o main.o

poodle_md.elf: boot.o main.o md.ld
	$(M68K_CC) $(LDFLAGS) -T md.ld boot.o main.o -o poodle_md.elf

$(ROM): poodle_md.elf
	$(M68K_OBJCOPY) -O binary --remove-section=.bss poodle_md.elf $(ROM)
	$(PYTHON3) -c 'import sys; p=sys.argv[1]; b=bytearray(open(p,"rb").read()); target=((len(b)+65535)//65536)*65536; b.extend(b"\xff"*(target-len(b))); open(p,"wb").write(b)' $(ROM)

clean:
	rm -f voice_pcm.h boot.o main.o poodle_md.elf $(ROM)

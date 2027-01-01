# @license SPDX-License-Identifier: GPL-3.0-or-later
# Poodle Ride Adventure — Official EverDrive Native C11 Cartridge Packager & Verifier Makefile
# Links directly against the shared C11 scientific compute core (../linux/src/pra_compute_core.c).

CC ?= gcc
CFLAGS ?= -O2 -Wall -Wextra -std=c11 -I../linux/src
LDFLAGS ?= -lm
BUILD_DIR ?= build
TARGET := $(BUILD_DIR)/pra-everdrive-tool

.PHONY: all clean selftest verify

all: $(TARGET)

$(BUILD_DIR):
	mkdir -p $(BUILD_DIR)

$(BUILD_DIR)/pra_compute_core.o: ../linux/src/pra_compute_core.c ../linux/src/pra_compute_core.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -c ../linux/src/pra_compute_core.c -o $@

$(BUILD_DIR)/pra_everdrive_core.o: src/pra_everdrive_core.c ../linux/src/pra_compute_core.h | $(BUILD_DIR)
	$(CC) $(CFLAGS) -c src/pra_everdrive_core.c -o $@

$(TARGET): $(BUILD_DIR)/pra_compute_core.o $(BUILD_DIR)/pra_everdrive_core.o
	$(CC) $(CFLAGS) $^ -o $@ $(LDFLAGS)

selftest: $(TARGET)
	./$(TARGET) --selftest

verify: $(TARGET)
	./$(TARGET) --selftest --build ../dist-offline $(BUILD_DIR)/PRA_CART.BIN
	./$(TARGET) --verify $(BUILD_DIR)/PRA_CART.BIN

clean:
	rm -rf $(BUILD_DIR)

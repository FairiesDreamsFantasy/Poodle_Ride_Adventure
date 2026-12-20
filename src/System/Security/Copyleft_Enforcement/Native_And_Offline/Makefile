# SPDX-License-Identifier: GPL-3.0-or-later
# Build & Verify Multi-Language Copyleft Enforcement Offline Core

CC ?= gcc
CXX ?= g++
PYTHON ?= python3

CFLAGS := -std=c99 -O2 -Wall -Wextra -Werror
CXXFLAGS := -std=c++17 -O2 -Wall -Wextra -Werror

.PHONY: all test-c test-cpp test-python test-shell clean

all: test-c test-cpp test-python test-shell

test-c:
	$(CC) $(CFLAGS) C/copyleft_core.c C/test_c_core.c -o /tmp/fdf_test_c_core
	/tmp/fdf_test_c_core
	rm -f /tmp/fdf_test_c_core

test-cpp:
	$(CXX) $(CXXFLAGS) Cpp/CopyleftEngine.cpp Cpp/test_cpp_engine.cpp -o /tmp/fdf_test_cpp_engine
	/tmp/fdf_test_cpp_engine
	rm -f /tmp/fdf_test_cpp_engine

test-python:
	$(PYTHON) Python/test_python_core.py

test-shell:
	sh Shell_And_Batch/verify_offline_media.sh Shell_And_Batch --oem-skipped

clean:
	rm -f /tmp/fdf_test_c_core /tmp/fdf_test_cpp_engine

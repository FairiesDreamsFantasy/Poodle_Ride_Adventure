// SPDX-License-Identifier: GPL-3.0-or-later
package assembly

func Align16(size int) int {
	return (size + 15) &^ 15
}

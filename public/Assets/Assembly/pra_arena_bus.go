package assembly

func Align16(size int) int {
	return (size + 15) &^ 15
}

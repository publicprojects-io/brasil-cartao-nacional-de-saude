// ==== brasil-cartao-nacional-de-saude
func validateCompact(s string) ErrorKind {
	// Digits only (else Characters) and exactly fifteen of them (else Length).
	if e := checkDigits(s, 15); e != none {
		return e
	}
	// The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
	// provisional one. Any other leading digit is not issued, so it is a Structure error.
	switch s[0] {
	case '1', '2', '7', '8', '9':
	default:
		return Structure
	}
	// Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
	weights := make([]int, 15)
	for i := range weights {
		weights[i] = 15 - i
	}
	// A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
	if weightedSum(digitsOf(s), weights)%11 == 0 {
		return none
	}
	return Checksum
}
// TESTS
func TestChecksTheWeightedSum(t *testing.T) {
	// Changing the last digit of a valid number breaks the multiple-of-11 sum.
	expect(t, "700000000000006", Checksum)
	// A leading 3 is not a card type that is issued.
	expect(t, "300000000000005", Structure)
}

func TestCoversWorkedCases(t *testing.T) {
	expect(t, "70000000000000", Length)
}

// ==== brasil-cartao-nacional-de-saude
private static ErrorKind validateCompact(String s) {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    ErrorKind shape = checkDigits(s, 15);
    if (shape != null) {
        return shape;
    }
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if ("12789".indexOf(s.charAt(0)) < 0) {
        return ErrorKind.STRUCTURE;
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    int[] weights = new int[15];
    for (int i = 0; i < 15; i++) {
        weights[i] = 15 - i;
    }
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    return weightedSum(digitsOf(s), weights) % 11 == 0 ? null : ErrorKind.CHECKSUM;
}
// TESTS
@Test
void checksTheWeightedSum() {
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    expect("700000000000006", ErrorKind.CHECKSUM);
    // A leading 3 is not a card type that is issued.
    expect("300000000000005", ErrorKind.STRUCTURE);
}

@Test
void coversWorkedCases() {
    expect("70000000000000", ErrorKind.LENGTH);
}

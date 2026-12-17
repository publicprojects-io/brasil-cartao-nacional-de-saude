// ==== brasil-cartao-nacional-de-saude
private fun validateCompact(s: String): ErrorKind? {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    checkDigits(s, 15)?.let { return it }
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if ("12789".indexOf(s[0]) < 0) {
        return ErrorKind.STRUCTURE
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    val weights = IntArray(15) { 15 - it }
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    return if (weightedSum(digitsOf(s), weights) % 11 == 0) null else ErrorKind.CHECKSUM
}
// TESTS
@Test
fun checksTheWeightedSum() {
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    expect("700000000000006", ErrorKind.CHECKSUM)
    // A leading 3 is not a card type that is issued.
    expect("300000000000005", ErrorKind.STRUCTURE)
}

@Test
fun coversWorkedCases() {
    expect("70000000000000", ErrorKind.LENGTH)
}

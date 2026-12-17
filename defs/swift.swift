// ==== brasil-cartao-nacional-de-saude
private func validateCompact(_ s: [UInt8]) -> ErrorKind? {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    if let e = checkDigits(s, 15) {
        return e
    }
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if !Array("12789".utf8).contains(s[0]) {
        return .structure
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    let weights = Array((1...15).reversed())
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    if weightedSum(digitsOf(s), weights) % 11 == 0 {
        return nil
    }
    return .checksum
}
// TESTS
func testChecksTheWeightedSum() {
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    expect("700000000000006", .checksum)
    // A leading 3 is not a card type that is issued.
    expect("300000000000005", .structure)
}

func testCoversWorkedCases() {
    expect("70000000000000", .length)
}

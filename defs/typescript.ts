// ==== brasil-cartao-nacional-de-saude
function validateCompact(s: string): ErrorKind | null {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    const e = checkDigits(s, [15]);
    if (e) return e;
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if (!["1", "2", "7", "8", "9"].includes(s[0] ?? "")) return "Structure";
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    const weights = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    return weightedSum(digitsOf(s), weights) % 11 === 0 ? null : "Checksum";
}
// TESTS
test("checks the weighted sum", () => {
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    expect(validate("700000000000006")).toEqual({ valid: false, error: "Checksum" });
    // A leading 3 is not a card type that is issued.
    expect(validate("300000000000005")).toEqual({ valid: false, error: "Structure" });
});

test("covers worked cases", () => {
    expect(validate("70000000000000")).toEqual({ valid: false, error: "Length" });
});

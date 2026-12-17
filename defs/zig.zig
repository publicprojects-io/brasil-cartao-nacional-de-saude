// ==== brasil-cartao-nacional-de-saude
/// The longest compact form a valid value can have.
const max_compact_length: usize = 15;

fn validateCompact(s: []const u8) ?ErrorKind {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    if (checkDigits(s, &.{15})) |e| return e;
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if (!byteIn(s[0], "12789")) return .structure;
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    const weights = [_]i64{ 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1 };
    var buf: [15]i64 = undefined;
    const d = digitsOf(s, &buf);
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    if (@mod(weightedSum(d, &weights), 11) == 0) return null;
    return .checksum;
}
// TESTS
test "checks_the_weighted_sum" {
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    try expect("700000000000006", .checksum);
    // A leading 3 is not a card type that is issued.
    try expect("300000000000005", .structure);
}

test "covers_worked_cases" {
    try expect("70000000000000", .length);
}

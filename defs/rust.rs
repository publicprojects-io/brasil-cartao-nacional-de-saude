// ==== brasil-cartao-nacional-de-saude
// EXAMPLE: "700 0000 0000 0005"
/// Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times
/// 15 down to 1 sum to a multiple of 11.
fn validate_compact(s: &str) -> Result<(), E> {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    check_digits(s, &[15])?;
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if !matches!(s.as_bytes()[0], b'1' | b'2' | b'7' | b'8' | b'9') {
        return Err(E::Structure);
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    let weights: Vec<u32> = (1..=15).rev().collect();
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    if weighted_sum(&digits_of(s), &weights).is_multiple_of(11) { Ok(()) } else { Err(E::Checksum) }
}
// TESTS
#[test]
fn checks_the_weighted_sum() {
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    assert_eq!(validate("700000000000006"), Err(E::Checksum));
    // A leading 3 is not a card type that is issued.
    assert_eq!(validate("300000000000005"), Err(E::Structure));
}

#[test]
fn covers_worked_cases() {
    assert_eq!(validate("70000000000000"), Err(E::Length));
}

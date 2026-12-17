# ==== brasil-cartao-nacional-de-saude
def _validate_compact(s: str) -> ErrorKind | None:
    # Digits only (else Characters) and exactly fifteen of them (else Length).
    shape = _check_digits(s, 15)
    if shape is not None:
        return shape
    # The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    # provisional one. Any other leading digit is not issued, so it is a Structure error.
    if s[0] not in "12789":
        return ErrorKind.STRUCTURE
    # Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    weights = list(range(15, 0, -1))
    # A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    return None if _weighted_sum(_digits_of(s), weights) % 11 == 0 else ErrorKind.CHECKSUM
# TESTS
def test_checks_the_weighted_sum() -> None:
    # Changing the last digit of a valid number breaks the multiple-of-11 sum.
    expect("700000000000006", ErrorKind.CHECKSUM)
    # A leading 3 is not a card type that is issued.
    expect("300000000000005", ErrorKind.STRUCTURE)


def test_covers_worked_cases() -> None:
    expect("70000000000000", ErrorKind.LENGTH)

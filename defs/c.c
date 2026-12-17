// ==== brasil-cartao-nacional-de-saude
static E validate_compact(const char *s, size_t n) {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    E r = check_digits(s, n, (const size_t[]){15}, 1);
    if (r != E_OK) {
        return r;
    }
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    char c = s[0];
    if (!(c == '1' || c == '2' || c == '7' || c == '8' || c == '9')) {
        return E_STRUCTURE;
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    uint32_t d[15];
    digits_of(s, n, d);
    uint32_t sum = weighted_sum(d, 15, (const uint32_t[]){15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1}, 15);
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    if (sum % 11 == 0) {
        return E_OK;
    }
    return E_CHECKSUM;
}
// TESTS
static void test_checks_the_weighted_sum(void) {
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    expect("700000000000006", E_CHECKSUM);
    // A leading 3 is not a card type that is issued.
    expect("300000000000005", E_STRUCTURE);
}

static void test_covers_worked_cases(void) {
    expect("70000000000000", E_LENGTH);
}

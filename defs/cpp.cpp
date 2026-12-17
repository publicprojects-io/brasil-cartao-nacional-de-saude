// ==== brasil-cartao-nacional-de-saude
inline std::optional<error_kind> validate_compact(std::string_view s) {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    if (auto e = check_digits(s, {15})) {
        return e;
    }
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if (!one_of(digit_value(s[0]), {1, 2, 7, 8, 9})) {
        return error_kind::structure;
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    std::vector<long long> weights;
    for (long long w = 15; w >= 1; --w) {
        weights.push_back(w);
    }
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    if (weighted_sum(digits_of(s), weights) % 11 == 0) {
        return std::nullopt;
    }
    return error_kind::checksum;
}
// TESTS
void test_checks_the_weighted_sum() {
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    expect("700000000000006", error_kind::checksum);
    // A leading 3 is not a card type that is issued.
    expect("300000000000005", error_kind::structure);
}

void test_covers_worked_cases() {
    expect("70000000000000", error_kind::length);
}

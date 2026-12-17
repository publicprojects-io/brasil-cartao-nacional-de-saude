# ==== brasil-cartao-nacional-de-saude
def validate_compact(s)
  # Digits only (else Characters) and exactly fifteen of them (else Length).
  shape = check_digits(s, 15)
  return shape if shape
  # The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
  # provisional one. Any other leading digit is not issued, so it is a Structure error.
  return :structure unless %w[1 2 7 8 9].include?(s[0])

  # Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
  weights = (1..15).to_a.reverse
  # A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
  (weighted_sum(digits_of(s), weights) % 11).zero? ? nil : :checksum
end
# TESTS
def test_checks_the_weighted_sum
  # Changing the last digit of a valid number breaks the multiple-of-11 sum.
  assert_kind "700000000000006", :checksum
  # A leading 3 is not a card type that is issued.
  assert_kind "300000000000005", :structure
end

def test_covers_worked_cases
  assert_kind "70000000000000", :length
end

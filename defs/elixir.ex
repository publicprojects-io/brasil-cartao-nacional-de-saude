# ==== brasil-cartao-nacional-de-saude
defp validate_compact(s) do
  # Digits only (else Characters) and exactly fifteen of them (else Length).
  with :ok <- check_digits(s, [15]) do
    cond do
      # The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
      # provisional one. Any other leading digit is not issued, so it is a Structure error.
      :binary.at(s, 0) not in [?1, ?2, ?7, ?8, ?9] ->
        {:error, :structure}

      true ->
        # Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
        weights = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
        # A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
        if rem(weighted_sum(digits_of(s), weights), 11) == 0,
          do: :ok,
          else: {:error, :checksum}
    end
  end
end
# TESTS
test "checks the weighted sum" do
  # Changing the last digit of a valid number breaks the multiple-of-11 sum.
  expect("700000000000006", :checksum)
  # A leading 3 is not a card type that is issued.
  expect("300000000000005", :structure)
end

test "covers worked cases" do
  expect("70000000000000", :length)
end

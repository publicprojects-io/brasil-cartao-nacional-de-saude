// ==== brasil-cartao-nacional-de-saude
private static E? ValidateCompact(string s)
{
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    if (CheckDigits(s, 15) is { } shape)
    {
        return shape;
    }
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if (s[0] is not ('1' or '2' or '7' or '8' or '9'))
    {
        return E.Structure;
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    int[] weights = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    return WeightedSum(DigitsOf(s), weights) % 11 == 0 ? null : E.Checksum;
}
// TESTS
/// <summary>Checks the weighted sum.</summary>
[Fact]
public void ChecksTheWeightedSum()
{
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    Assert.Equal(E.Checksum, Id.Validate("700000000000006"));
    // A leading 3 is not a card type that is issued.
    Assert.Equal(E.Structure, Id.Validate("300000000000005"));
}

/// <summary>Covers worked cases.</summary>
[Fact]
public void CoversWorkedCases()
{
    Assert.Equal(E.Length, Id.Validate("70000000000000"));
}

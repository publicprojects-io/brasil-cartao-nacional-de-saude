// ==== brasil-cartao-nacional-de-saude
private static function validateCompact(string $s): ?ErrorKind
{
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    $e = self::checkDigits($s, [15]);
    if ($e !== null) {
        return $e;
    }
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if (!in_array($s[0], ['1', '2', '7', '8', '9'], true)) {
        return ErrorKind::Structure;
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    $weights = range(15, 1);
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    return self::weightedSum(self::digitsOf($s), $weights) % 11 === 0 ? null : ErrorKind::Checksum;
}
// TESTS
public function testChecksTheWeightedSum(): void
{
    // Changing the last digit of a valid number breaks the multiple-of-11 sum.
    $this->expect('700000000000006', ErrorKind::Checksum);
    // A leading 3 is not a card type that is issued.
    $this->expect('300000000000005', ErrorKind::Structure);
}

public function testCoversWorkedCases(): void
{
    $this->expect('70000000000000', ErrorKind::Length);
}

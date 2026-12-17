## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

1. **Characters and length.** Every character of `s` must be an ASCII digit, else report
   `Characters`; `len(s)` must be 15, else report `Length`. This is `check_digits(s, [15])`.
2. **Card type.** `s[0]` must be `1` or `2` (definitive card) or `7`, `8` or `9` (provisional
   card), else report `Structure`.
3. **Weighted sum.** `weighted_sum(digits_of(s), [15, 14, 13, ..., 2, 1])` over all fifteen
   digits (the check digit included, weight 1) must be divisible by 11, else report
   `Checksum`.
4. Accept.

## Pseudocode

```text
function validate_compact(s):
    check_digits(s, [15])                                      # Characters, Length
    if s[0] not in "12789":
        report Structure                                       # Structure
    weights = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]
    if weighted_sum(digits_of(s), weights) mod 11 != 0:
        report Checksum                                        # Checksum
    accept
```

## Notes

- The same rule is applied to definitive and provisional cards.
- Examples: `700000000000005` is valid, `700000000000006` is `Checksum`, `300000000000005` is
  `Structure`.
- Non-ASCII input fails step 1, so it is always `Characters`; so is the empty string.

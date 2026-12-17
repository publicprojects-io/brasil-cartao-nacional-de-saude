# Spec: National Health Card (CNS) (Brazil) — C#

- **Package**: `PublicProjects.BrasilCartaoNacionalDeSaude`
- **Source**: [`src/PublicProjects.BrasilCartaoNacionalDeSaude/BrasilCartaoNacionalDeSaude.cs`](../src/PublicProjects.BrasilCartaoNacionalDeSaude/BrasilCartaoNacionalDeSaude.cs)
- **Status**: implemented
- **Twin**: the Rust crate `brasil-cartao-nacional-de-saude`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `brasil-cartao-nacional-de-saude` components and validator; [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)

This file is the contract for the package and the source of truth. Where the code, the
XML documentation, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Brazil (Brasil) |
| ISO 3166 code | `BR` |
| Identifier | National Health Card (CNS) |
| Native name | Cartão Nacional de Saúde (CNS) |
| Check digit | yes |

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

Where a person finds it: Printed on the Cartão SUS (physical or digital health card) and required for any public health-system appointment, prescription, or vaccination record in Brazil.

## Format

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

## Normalization

### `BrasilCartaoNacionalDeSaude.Compact(string value) : string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; throws `ArgumentNullException` only for null.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `700 0000 0000 0005` | `700000000000005` |

## Contract

### `BrasilCartaoNacionalDeSaude.Validate(string value) : BrasilCartaoNacionalDeSaudeError?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.
- The rules are tried in this order and the first broken is returned:

1. `BrasilCartaoNacionalDeSaudeError.Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `BrasilCartaoNacionalDeSaudeError.Length`: too few or too many characters once separators are removed.
3. `BrasilCartaoNacionalDeSaudeError.Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
4. `BrasilCartaoNacionalDeSaudeError.Checksum`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `null` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `null`, `Err(Error::K)` ↔ `BrasilCartaoNacionalDeSaudeError.K`).

- `BrasilCartaoNacionalDeSaude.IsValid(x)` is true exactly when `Validate(x)` is null; it is false for null.
- `BrasilCartaoNacionalDeSaude.Parse(x)` throws `BrasilCartaoNacionalDeSaudeException` with `Error == e` exactly when `Validate(x) == e`; otherwise it holds `Compact(x)`.
- `BrasilCartaoNacionalDeSaude.TryParse(x, out id)` returns false exactly when `Parse` would throw.
- `Value` and `ToString()` give the compact form; equality and hashing compare it.
- The constructor is private; `default` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `BrasilCartaoNacionalDeSaudeError.Characters` | `characters that cannot appear in this identifier` | yes |
| `BrasilCartaoNacionalDeSaudeError.Length` | `the wrong number of characters` | yes |
| `BrasilCartaoNacionalDeSaudeError.Checksum` | `the check digit or check letter does not match` | yes |
| `BrasilCartaoNacionalDeSaudeError.Date` | `an embedded date that is not a real calendar date` | no |
| `BrasilCartaoNacionalDeSaudeError.Structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `null` |
| `700000000000006` | `BrasilCartaoNacionalDeSaudeError.Checksum` |
| `300000000000005` | `BrasilCartaoNacionalDeSaudeError.Structure` |
| `70000000000000` | `BrasilCartaoNacionalDeSaudeError.Length` |
| `§00 0000 0000 0005` | `BrasilCartaoNacionalDeSaudeError.Characters` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `src/PublicProjects.BrasilCartaoNacionalDeSaude/BrasilCartaoNacionalDeSaude.cs`, and the Rust twin's;
3. the XML documentation and the README;
4. the tests, including the worked examples table above.

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` component documentation.

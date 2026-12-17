# Spec: National Health Card (CNS) (Brazil) — C

- **Package**: `brasil-cartao-nacional-de-saude-with-c`
- **Source**: [`src/brasil_cartao_nacional_de_saude.c`](../src/brasil_cartao_nacional_de_saude.c)
- **Status**: implemented
- **Twin**: the Rust crate `brasil-cartao-nacional-de-saude`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `brasil-cartao-nacional-de-saude` components and validator; [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)

This file is the contract for the package and the source of truth. Where the code, the
Doxygen comments, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `size_t brasil_cartao_nacional_de_saude_compact(const char *value, char *out, size_t out_size)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; `NULL` compacts to the empty string; returns the full length and writes at most `out_size` bytes, NUL included.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `700 0000 0000 0005` | `700000000000005` |

## Contract

### `brasil_cartao_nacional_de_saude_result brasil_cartao_nacional_de_saude_validate(const char *value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.
- The rules are tried in this order and the first broken is returned:

1. `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH`: too few or too many characters once separators are removed.
3. `BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
4. `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK`, `Err(Error::K)` ↔ `BRASIL_CARTAO_NACIONAL_DE_SAUDE_K`).

- `brasil_cartao_nacional_de_saude_validate` returns `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK` (zero) or exactly one of the five error kinds; `NULL` gives `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS`.
- `brasil_cartao_nacional_de_saude_is_valid(x)` is true exactly when `brasil_cartao_nacional_de_saude_validate(x)` is `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK`.
- `brasil_cartao_nacional_de_saude_compact(x, out, size)` returns the length of the compact form and, when `out` is not `NULL` and `size` is not zero, writes as much of it as fits followed by a NUL (as `snprintf` does); `out` may be `NULL` (then nothing is written).
- `brasil_cartao_nacional_de_saude_parse(x, &v)` returns what `brasil_cartao_nacional_de_saude_validate(x)` returns; on `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK`, `v.compact` holds the compact form, otherwise the empty string.
- `brasil_cartao_nacional_de_saude_describe(k)` returns the fixed description of `k`, the same text as the Rust crate's `Display`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS` | `characters that cannot appear in this identifier` | yes |
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH` | `the wrong number of characters` | yes |
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM` | `the check digit or check letter does not match` | yes |
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_DATE` | `an embedded date that is not a real calendar date` | no |
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK` |
| `700000000000006` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM` |
| `300000000000005` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE` |
| `70000000000000` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH` |
| `§00 0000 0000 0005` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS` |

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
2. the code in `src/brasil_cartao_nacional_de_saude.c`, and the Rust twin's;
3. the Doxygen comments and the README;
4. the tests, including the worked examples table above.

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` component documentation.

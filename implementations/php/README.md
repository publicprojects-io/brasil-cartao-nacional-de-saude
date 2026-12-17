# brasil-cartao-nacional-de-saude-with-php

Validate the **National Health Card (CNS)** of **Brazil** — Cartão Nacional de Saúde (CNS) (Brasil) — in PHP.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The PHP twin of the Rust crate [`brasil-cartao-nacional-de-saude`](https://github.com/publicprojects-io/brasil-cartao-nacional-de-saude/tree/main/implementations/rust): same rules, same results.

## Introduction

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

**Where to find it:** Printed on the Cartão SUS (physical or digital health card) and required for any public health-system appointment, prescription, or vaccination record in Brazil.

| | |
|---|---|
| Country | Brazil (Brasil), ISO 3166 code `BR` |
| Identifier | National Health Card (CNS) |
| Native name | Cartão Nacional de Saúde (CNS) |
| Check digit | yes, verified by this package |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

```sh
composer require publicprojects/brasil-cartao-nacional-de-saude-with-php
```

The package needs PHP 8.1 or later and no extension beyond the core. Its namespace is `PublicProjects\BrasilCartaoNacionalDeSaude`, so it can be used alongside the other identifier packages of this family.

## Quick start

```php
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;

// A well-formed value passes.
BrasilCartaoNacionalDeSaude::validate('700 0000 0000 0005'); // null
BrasilCartaoNacionalDeSaude::isValid('700 0000 0000 0005'); // true

// A malformed value fails with the rule it broke.
BrasilCartaoNacionalDeSaude::validate('§00 0000 0000 0005'); // ErrorKind::Characters
```

## Tutorial

### 1. Validate what the user typed

```php
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;

$typed = '700 0000 0000 0005';
if (BrasilCartaoNacionalDeSaude::validate($typed) === null) {
    // Accept the value.
    echo "accepted\n";
}

// Prints:
// accepted
```

### 2. Tell the user what is wrong

```php
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;
use PublicProjects\BrasilCartaoNacionalDeSaude\ErrorKind;

$message = fn (ErrorKind $error): string => match ($error) {
    ErrorKind::Characters => 'This number contains characters that are not allowed.',
    ErrorKind::Length => 'This number has the wrong number of characters.',
    ErrorKind::Checksum => 'This number looks mistyped: its check digit does not match.',
    ErrorKind::Date => 'The date of birth in this number is not a real date.',
    ErrorKind::Structure => 'This number does not follow the issuing rules.',
};

$error = BrasilCartaoNacionalDeSaude::validate('§00 0000 0000 0005');
if ($error !== null) {
    echo $message($error), "\n";
}

// Prints:
// This number contains characters that are not allowed.
```

### 3. Keep the validated value

```php
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;

$id = BrasilCartaoNacionalDeSaude::parse('700 0000 0000 0005');
echo $id, "\n";
echo 'stored ', strlen($id->value()), " characters\n";

// Prints:
// 700000000000005
// stored 15 characters
```

### 4. Normalize before storing

```php
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;

echo BrasilCartaoNacionalDeSaude::compact('700 0000 0000 0005'), "\n";

// Prints:
// 700000000000005
```

### 5. Check many values at once

```php
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;

$inputs = ['700 0000 0000 0005', '§00 0000 0000 0005', ''];
$accepted = array_values(array_filter($inputs, BrasilCartaoNacionalDeSaude::isValid(...)));
$problems = count($inputs) - count($accepted);
echo count($accepted), ' ', $problems, "\n";

// Prints:
// 1 2
```

### 6. Catch an invalid value

```php
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;
use PublicProjects\BrasilCartaoNacionalDeSaude\IdentifierException;

try {
    BrasilCartaoNacionalDeSaude::parse('§00 0000 0000 0005');
} catch (IdentifierException $e) {
    echo $e->kind()->name, "\n";
    echo $e->getMessage(), "\n";
}
echo BrasilCartaoNacionalDeSaude::tryParse('§00 0000 0000 0005') === null ? 'null' : 'parsed', "\n";

// Prints:
// Characters
// characters that cannot appear in this identifier
// null
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `null` |
| `700000000000006` | `ErrorKind::Checksum` |
| `300000000000005` | `ErrorKind::Structure` |
| `70000000000000` | `ErrorKind::Length` |
| `§00 0000 0000 0005` | `ErrorKind::Characters` |

## Format

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

## Validation rules

Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind::Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00 0000 0000 0005` |
| `ErrorKind::Length` | too few or too many characters once separators are removed | `70000000000000` |
| `ErrorKind::Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `300000000000005` |
| `ErrorKind::Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `700000000000006` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `BrasilCartaoNacionalDeSaude::validate(string $value): ?ErrorKind` | Check a value; on failure, name the rule it broke. |
| `BrasilCartaoNacionalDeSaude::isValid(string $value): bool` | Check a value when only yes or no matters. |
| `BrasilCartaoNacionalDeSaude::compact(string $value): string` | The normalized form that is validated and stored. |
| `BrasilCartaoNacionalDeSaude` | A validated value: `parse` (throws), `tryParse` (returns `null`), `value`, `__toString`, `equals`, `jsonSerialize`. |
| `ErrorKind` | A string-backed enum: `Characters`, `Length`, `Checksum`, `Date`, `Structure`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `InvalidArgumentException`. |

Every method takes a `string` under `declare(strict_types=1)`; a non-string is a `TypeError`, not invalid data. Full documentation is in the PHPDoc comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the PHPDoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `declare(strict_types=1)` in every file; checked by PHPStan at its highest level; the class is final and immutable.
- **Bytes, like Rust.** PHP strings are bytes, as Rust's are, so the validator reads them byte by byte with ASCII-only tests; no `mbstring` needed.
- **Same as Rust.** Results match the Rust crate `brasil-cartao-nacional-de-saude` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. The check digit is verified.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
composer install
vendor/bin/phpunit   # unit tests, worked examples and the README examples
```

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- [Specification](spec/index.md)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

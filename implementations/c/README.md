# brasil-cartao-nacional-de-saude-with-c

Validate the **National Health Card (CNS)** of **Brazil** — Cartão Nacional de Saúde (CNS) (Brasil) — in C.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C twin of the Rust crate [`brasil-cartao-nacional-de-saude`](https://github.com/publicprojects-io/brasil-cartao-nacional-de-saude/tree/main/implementations/rust): same rules, same results.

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

Copy `include/brasil_cartao_nacional_de_saude.h` and `src/brasil_cartao_nacional_de_saude.c` into your project, or build the static library:

```sh
make            # build/libbrasil_cartao_nacional_de_saude.a
make test       # unit tests, worked examples, README examples, and a sanitizer run
```

or with CMake:

```sh
cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
```

The library needs a C11 compiler and nothing else: no allocation in the common case, no global state, no locale. Include it as `#include "brasil_cartao_nacional_de_saude.h"`.

## Quick start

```c
#include "brasil_cartao_nacional_de_saude.h"

/* A well-formed value passes. */
brasil_cartao_nacional_de_saude_validate("700 0000 0000 0005"); /* BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK */
brasil_cartao_nacional_de_saude_is_valid("700 0000 0000 0005"); /* true */

/* A malformed value fails with the rule it broke. */
brasil_cartao_nacional_de_saude_validate("§00 0000 0000 0005"); /* BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS */
```

## Tutorial

### 1. Validate what the user typed

```c
#include <assert.h>
#include "brasil_cartao_nacional_de_saude.h"

void example_validate(void) {
    const char *typed = "700 0000 0000 0005";
    if (brasil_cartao_nacional_de_saude_validate(typed) == BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK) {
        /* Accept the value. */
    }
    assert(brasil_cartao_nacional_de_saude_is_valid(typed));
}
```

### 2. Tell the user what is wrong

```c
#include <assert.h>
#include <string.h>
#include "brasil_cartao_nacional_de_saude.h"

static const char *message(brasil_cartao_nacional_de_saude_result result) {
    switch (result) {
    case BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK:
        return "";
    case BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS:
        return "This number contains characters that are not allowed.";
    case BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH:
        return "This number has the wrong number of characters.";
    case BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM:
        return "This number looks mistyped: its check digit does not match.";
    case BRASIL_CARTAO_NACIONAL_DE_SAUDE_DATE:
        return "The date of birth in this number is not a real date.";
    case BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE:
        return "This number does not follow the issuing rules.";
    }
    return "This number is not valid.";
}

void example_message(void) {
    assert(strcmp(message(brasil_cartao_nacional_de_saude_validate("§00 0000 0000 0005")), "This number contains characters that are not allowed.") == 0);
}
```

### 3. Keep the validated value

```c
#include <assert.h>
#include <string.h>
#include "brasil_cartao_nacional_de_saude.h"

void example_parse(void) {
    brasil_cartao_nacional_de_saude_value id;
    if (brasil_cartao_nacional_de_saude_parse("700 0000 0000 0005", &id) == BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK) {
        /* id.compact holds the compact form, ready to store. */
        assert(strcmp(id.compact, "700000000000005") == 0);
    }
}
```

### 4. Normalize before storing

```c
#include <assert.h>
#include <string.h>
#include "brasil_cartao_nacional_de_saude.h"

void example_compact(void) {
    char out[64];
    /* Returns the length the compact form needs, like snprintf. */
    size_t needed = brasil_cartao_nacional_de_saude_compact("700 0000 0000 0005", out, sizeof out);
    assert(needed < sizeof out);
    assert(strcmp(out, "700000000000005") == 0);
}
```

### 5. Check many values at once

```c
#include <assert.h>
#include "brasil_cartao_nacional_de_saude.h"

void example_many(void) {
    const char *inputs[] = {"700 0000 0000 0005", "§00 0000 0000 0005", ""};
    size_t accepted = 0;
    size_t problems = 0;
    for (size_t i = 0; i < sizeof inputs / sizeof inputs[0]; i++) {
        if (brasil_cartao_nacional_de_saude_is_valid(inputs[i])) {
            accepted++;
        } else {
            problems++;
        }
    }
    assert(accepted == 1 && problems == 2);
}
```

### 6. Describe an invalid value

```c
#include <assert.h>
#include <string.h>
#include "brasil_cartao_nacional_de_saude.h"

void example_describe(void) {
    brasil_cartao_nacional_de_saude_result result = brasil_cartao_nacional_de_saude_validate("§00 0000 0000 0005");
    assert(result == BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS);
    /* The description names the rule; it never contains any part of the input. */
    assert(strcmp(brasil_cartao_nacional_de_saude_describe(result), "characters that cannot appear in this identifier") == 0);
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK` |
| `700000000000006` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM` |
| `300000000000005` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE` |
| `70000000000000` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH` |
| `§00 0000 0000 0005` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS` |

## Format

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

## Validation rules

Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00 0000 0000 0005` |
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH` | too few or too many characters once separators are removed | `70000000000000` |
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `300000000000005` |
| `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `700000000000006` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `brasil_cartao_nacional_de_saude_result brasil_cartao_nacional_de_saude_validate(const char *value)` | Check a value: `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK`, or the kind of the first rule it broke. |
| `bool brasil_cartao_nacional_de_saude_is_valid(const char *value)` | Check a value when only yes or no matters. |
| `size_t brasil_cartao_nacional_de_saude_compact(const char *value, char *out, size_t out_size)` | Write the normalized form that is validated and stored; returns the length it needs, like `snprintf`. |
| `brasil_cartao_nacional_de_saude_validate_n`, `brasil_cartao_nacional_de_saude_is_valid_n`, `brasil_cartao_nacional_de_saude_compact_n` | The same, for a string given by pointer and length (which may hold NUL bytes). |
| `brasil_cartao_nacional_de_saude_result brasil_cartao_nacional_de_saude_parse(const char *value, brasil_cartao_nacional_de_saude_value *out)` | Validate and keep the compact form in a `brasil_cartao_nacional_de_saude_value`. |
| `const char *brasil_cartao_nacional_de_saude_describe(brasil_cartao_nacional_de_saude_result result)` | A short description of the rule, which never contains any part of the input. |
| `brasil_cartao_nacional_de_saude_result` | `BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK` (0), `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS`, `BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH`, `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM`, `BRASIL_CARTAO_NACIONAL_DE_SAUDE_DATE`, `BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE`. |

Every function is total over NUL-terminated strings, of any length and any bytes, and never reads or writes out of bounds. A `NULL` value is rejected as `BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS` (and compacts to the empty string). Every public symbol starts with `brasil_cartao_nacional_de_saude_` or `BRASIL_CARTAO_NACIONAL_DE_SAUDE_`, so this library links together with the other libraries of its family. Full documentation is in the Doxygen comments of `include/brasil_cartao_nacional_de_saude.h`.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Doxygen comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Built with `-std=c11 -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion`, and tested under AddressSanitizer and UndefinedBehaviorSanitizer; byte-level ASCII tests, as the Rust crate's.
- **No allocation in the common case.** The compact form is built in a 256-byte stack buffer; only a compact form longer than that (far beyond any identifier) is built on the heap, so even a very long string gets exactly the Rust crate's answer.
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
make test    # unit tests, worked examples, README examples, sanitizer run
make clean
```

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- [Specification](spec/index.md)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

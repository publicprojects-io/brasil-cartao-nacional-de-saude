# brasil-cartao-nacional-de-saude-with-go

Validate the **National Health Card (CNS)** of **Brazil** — Cartão Nacional de Saúde (CNS) (Brasil) — in Go.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Go twin of the Rust crate [`brasil-cartao-nacional-de-saude`](https://github.com/publicprojects-io/brasil-cartao-nacional-de-saude/tree/main/implementations/rust): same rules, same results.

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
go get github.com/publicprojects-io/brasil-cartao-nacional-de-saude/implementations/go
```

The module needs Go 1.22 or later. Import it as `brasil_cartao_nacional_de_saude "github.com/publicprojects-io/brasil-cartao-nacional-de-saude/implementations/go"`.

## Quick start

```go
// A well-formed value passes.
brasil_cartao_nacional_de_saude.Validate("700 0000 0000 0005") // nil
brasil_cartao_nacional_de_saude.IsValid("700 0000 0000 0005") // true

// A malformed value fails with the rule it broke.
errors.Is(brasil_cartao_nacional_de_saude.Validate("§00 0000 0000 0005"), brasil_cartao_nacional_de_saude.Characters) // true
```

## Tutorial

### 1. Validate what the user typed

```go
package main

import (
	"fmt"

	brasil_cartao_nacional_de_saude "github.com/publicprojects-io/brasil-cartao-nacional-de-saude/implementations/go"
)

func main() {
	typed := "700 0000 0000 0005"
	if err := brasil_cartao_nacional_de_saude.Validate(typed); err == nil {
		// Accept the value.
		fmt.Println("accepted")
	}
	// Output:
	// accepted
}
```

### 2. Tell the user what is wrong

```go
package main

import (
	"errors"
	"fmt"

	brasil_cartao_nacional_de_saude "github.com/publicprojects-io/brasil-cartao-nacional-de-saude/implementations/go"
)

func main() {
	message := func(err error) string {
		switch {
		case errors.Is(err, brasil_cartao_nacional_de_saude.Characters):
			return "This number contains characters that are not allowed."
		case errors.Is(err, brasil_cartao_nacional_de_saude.Length):
			return "This number has the wrong number of characters."
		case errors.Is(err, brasil_cartao_nacional_de_saude.Checksum):
			return "This number looks mistyped: its check digit does not match."
		case errors.Is(err, brasil_cartao_nacional_de_saude.Date):
			return "The date of birth in this number is not a real date."
		case errors.Is(err, brasil_cartao_nacional_de_saude.Structure):
			return "This number does not follow the issuing rules."
		}
		return "This number is not valid."
	}

	fmt.Println(message(brasil_cartao_nacional_de_saude.Validate("§00 0000 0000 0005")))
	// Output:
	// This number contains characters that are not allowed.
}
```

### 3. Keep the validated value

```go
package main

import (
	"fmt"

	brasil_cartao_nacional_de_saude "github.com/publicprojects-io/brasil-cartao-nacional-de-saude/implementations/go"
)

func main() {
	id, err := brasil_cartao_nacional_de_saude.Parse("700 0000 0000 0005")
	if err != nil {
		panic(err)
	}
	fmt.Println(id)
	fmt.Printf("stored %d characters\n", len(id.String()))
	// Output:
	// 700000000000005
	// stored 15 characters
}
```

### 4. Normalize before storing

```go
package main

import (
	"fmt"

	brasil_cartao_nacional_de_saude "github.com/publicprojects-io/brasil-cartao-nacional-de-saude/implementations/go"
)

func main() {
	fmt.Println(brasil_cartao_nacional_de_saude.Compact("700 0000 0000 0005"))
	// Output:
	// 700000000000005
}
```

### 5. Check many values at once

```go
package main

import (
	"fmt"

	brasil_cartao_nacional_de_saude "github.com/publicprojects-io/brasil-cartao-nacional-de-saude/implementations/go"
)

func main() {
	inputs := []string{"700 0000 0000 0005", "§00 0000 0000 0005", ""}
	var accepted []string
	problems := 0
	for _, value := range inputs {
		if brasil_cartao_nacional_de_saude.IsValid(value) {
			accepted = append(accepted, value)
		} else {
			problems++
		}
	}
	fmt.Println(len(accepted), problems)
	// Output:
	// 1 2
}
```

### 6. Catch an invalid value

```go
package main

import (
	"errors"
	"fmt"

	brasil_cartao_nacional_de_saude "github.com/publicprojects-io/brasil-cartao-nacional-de-saude/implementations/go"
)

func main() {
	_, err := brasil_cartao_nacional_de_saude.Parse("§00 0000 0000 0005")
	var kind brasil_cartao_nacional_de_saude.ErrorKind
	fmt.Println(errors.As(err, &kind), kind == brasil_cartao_nacional_de_saude.Characters)
	fmt.Println(err)
	// Output:
	// true true
	// characters that cannot appear in this identifier
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `nil` |
| `700000000000006` | `brasil_cartao_nacional_de_saude.Checksum` |
| `300000000000005` | `brasil_cartao_nacional_de_saude.Structure` |
| `70000000000000` | `brasil_cartao_nacional_de_saude.Length` |
| `§00 0000 0000 0005` | `brasil_cartao_nacional_de_saude.Characters` |

## Format

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

## Validation rules

Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00 0000 0000 0005` |
| `Length` | too few or too many characters once separators are removed | `70000000000000` |
| `Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `300000000000005` |
| `Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `700000000000006` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `Validate(value string) error` | Check a value; on failure, return the `ErrorKind` of the rule it broke. |
| `IsValid(value string) bool` | Check a value when only yes or no matters. |
| `Compact(value string) string` | The normalized form that is validated and stored. |
| `BrasilCartaoNacionalDeSaude` | A validated value: `Parse` (returns an error), `String`, `MarshalText`, `UnmarshalText`; comparable with `==`. |
| `ErrorKind` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`; implements `error`, so `errors.Is` and `errors.As` work. |

Every exported function is total over strings: none panics. Full documentation is in the Go doc comments (`go doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Go doc comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `go vet` clean; byte-level ASCII tests, as the Rust crate's.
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
go test ./...   # unit tests, worked examples and the README examples
go vet ./...
```

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- [Specification](spec/index.md)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

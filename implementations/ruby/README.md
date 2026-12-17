# brasil-cartao-nacional-de-saude-with-ruby

Validate the **National Health Card (CNS)** of **Brazil** — Cartão Nacional de Saúde (CNS) (Brasil) — in Ruby.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Ruby twin of the Rust crate [`brasil-cartao-nacional-de-saude`](https://github.com/publicprojects-io/brasil-cartao-nacional-de-saude/tree/main/implementations/rust): same rules, same results.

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
gem install publicprojects-brasil-cartao-nacional-de-saude
```

Or in a Gemfile:

```ruby
gem "publicprojects-brasil-cartao-nacional-de-saude"
```

The gem needs Ruby 3.0 or later and has no dependencies. Load it with `require "publicprojects/brasil_cartao_nacional_de_saude"`; everything lives in the module `PublicProjects::BrasilCartaoNacionalDeSaude`, so gems of this family can be loaded together.

## Quick start

```ruby
require "publicprojects/brasil_cartao_nacional_de_saude"

# A well-formed value passes.
PublicProjects::BrasilCartaoNacionalDeSaude.validate("700 0000 0000 0005") # => nil
PublicProjects::BrasilCartaoNacionalDeSaude.valid?("700 0000 0000 0005") # => true

# A malformed value fails with the rule it broke.
PublicProjects::BrasilCartaoNacionalDeSaude.validate("§00 0000 0000 0005") # => :characters
```

## Tutorial

### 1. Validate what the user typed

```ruby
require "publicprojects/brasil_cartao_nacional_de_saude"

typed = "700 0000 0000 0005"
PublicProjects::BrasilCartaoNacionalDeSaude.validate(typed) # => nil
PublicProjects::BrasilCartaoNacionalDeSaude.valid?(typed) # => true
```

### 2. Tell the user what is wrong

```ruby
require "publicprojects/brasil_cartao_nacional_de_saude"

messages = {
  characters: "This number contains characters that are not allowed.",
  length: "This number has the wrong number of characters.",
  checksum: "This number looks mistyped: its check digit does not match.",
  date: "The date of birth in this number is not a real date.",
  structure: "This number does not follow the issuing rules."
}

error = PublicProjects::BrasilCartaoNacionalDeSaude.validate("§00 0000 0000 0005")
error # => :characters
messages.fetch(error) # => "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```ruby
require "publicprojects/brasil_cartao_nacional_de_saude"

number = PublicProjects::BrasilCartaoNacionalDeSaude::Identifier.parse("700 0000 0000 0005")
number.value # => "700000000000005"
number.to_s # => "700000000000005"
"stored #{number.value.length} characters" # => "stored 15 characters"
```

### 4. Normalize before storing

```ruby
require "publicprojects/brasil_cartao_nacional_de_saude"

PublicProjects::BrasilCartaoNacionalDeSaude.compact("700 0000 0000 0005") # => "700000000000005"
```

### 5. Check many values at once

```ruby
require "publicprojects/brasil_cartao_nacional_de_saude"

inputs = ["700 0000 0000 0005", "§00 0000 0000 0005", ""]
inputs.select { |value| PublicProjects::BrasilCartaoNacionalDeSaude.valid?(value) } # => ["700 0000 0000 0005"]
inputs.count { |value| PublicProjects::BrasilCartaoNacionalDeSaude.validate(value) } # => 2
```

### 6. Catch an invalid value

```ruby
require "publicprojects/brasil_cartao_nacional_de_saude"

error =
  begin
    PublicProjects::BrasilCartaoNacionalDeSaude::Identifier.parse("§00 0000 0000 0005")
  rescue PublicProjects::BrasilCartaoNacionalDeSaude::Error => e
    e
  end
error.kind # => :characters
error.message # => "characters that cannot appear in this identifier"
PublicProjects::BrasilCartaoNacionalDeSaude.describe(:characters) # => "characters that cannot appear in this identifier"

PublicProjects::BrasilCartaoNacionalDeSaude::Identifier.try_parse("§00 0000 0000 0005") # => nil
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `nil` |
| `700000000000006` | `:checksum` |
| `300000000000005` | `:structure` |
| `70000000000000` | `:length` |
| `§00 0000 0000 0005` | `:characters` |

## Format

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

## Validation rules

Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00 0000 0000 0005` |
| `:length` | too few or too many characters once separators are removed | `70000000000000` |
| `:structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `300000000000005` |
| `:checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `700000000000006` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `PublicProjects::BrasilCartaoNacionalDeSaude.validate(value) -> Symbol or nil` | Check a value; on failure, name the rule it broke. |
| `PublicProjects::BrasilCartaoNacionalDeSaude.valid?(value) -> true or false` | Check a value when only yes or no matters. |
| `PublicProjects::BrasilCartaoNacionalDeSaude.compact(value) -> String` | The normalized form that is validated and stored. |
| `PublicProjects::BrasilCartaoNacionalDeSaude.describe(kind) -> String` | A fixed description of an error kind. |
| `PublicProjects::BrasilCartaoNacionalDeSaude::Identifier` | A validated, frozen value: `.parse(value)` or `.new(value)` (raise `Error`), `.try_parse(value)` (returns `nil`), `#value`, `#to_s`; `==`, `eql?`, `hash` and `<=>` use the compact form. |
| `PublicProjects::BrasilCartaoNacionalDeSaude::Error` | Raised by `parse`; `#kind` names the rule (`:characters`, `:length`, `:checksum`, `:date`, `:structure`). Subclass of `ArgumentError`. |
| `PublicProjects::BrasilCartaoNacionalDeSaude::KINDS` | The five error kinds, in order. |

A value that is not a `String` is a programming error, not invalid data: every function raises `TypeError` for it. Input is read as UTF-8: a string in another encoding is converted, and invalid bytes never raise (they are reported as `:characters` like any other character outside the scheme). Full documentation is in the YARD comments (`yard doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the YARD documentation comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Warning-free under `ruby -w`; frozen string literals; ASCII-only character tests (explicit ranges such as `[0-9]`, never `[[:digit:]]`, which accepts other scripts), as the Rust crate's byte tests.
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
rake test               # unit tests, worked examples and the README examples
ruby -wc lib/**/*.rb     # syntax and warnings
gem build *.gemspec
```

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- [Specification](spec/index.md)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

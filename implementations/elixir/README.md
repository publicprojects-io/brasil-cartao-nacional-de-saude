# brasil-cartao-nacional-de-saude-with-elixir

Validate the **National Health Card (CNS)** of **Brazil** — Cartão Nacional de Saúde (CNS) (Brasil) — in Elixir.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Elixir twin of the Rust crate [`brasil-cartao-nacional-de-saude`](https://github.com/publicprojects-io/brasil-cartao-nacional-de-saude/tree/main/implementations/rust): same rules, same results.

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

Add the package to the dependencies in `mix.exs`:

```elixir
def deps do
  [
    {:brasil_cartao_nacional_de_saude, "~> 0.1.0"}
  ]
end
```

The package needs Elixir 1.15 or later and has no dependencies. Its module is `PublicProjects.BrasilCartaoNacionalDeSaude`.

## Quick start

```elixir
iex> alias PublicProjects.BrasilCartaoNacionalDeSaude
iex> BrasilCartaoNacionalDeSaude.validate("700 0000 0000 0005")
:ok
iex> BrasilCartaoNacionalDeSaude.valid?("700 0000 0000 0005")
true
iex> BrasilCartaoNacionalDeSaude.validate("§00 0000 0000 0005")
{:error, :characters}
```

## Tutorial

### 1. Validate what the user typed

```elixir
iex> alias PublicProjects.BrasilCartaoNacionalDeSaude
iex> typed = "700 0000 0000 0005"
iex> BrasilCartaoNacionalDeSaude.validate(typed)
:ok
iex> BrasilCartaoNacionalDeSaude.valid?(typed)
true
```

### 2. Tell the user what is wrong

```elixir
iex> alias PublicProjects.BrasilCartaoNacionalDeSaude
iex> message = fn
...>   :ok -> nil
...>   {:error, :characters} -> "This number contains characters that are not allowed."
...>   {:error, :length} -> "This number has the wrong number of characters."
...>   {:error, :checksum} -> "This number looks mistyped: its check digit does not match."
...>   {:error, :date} -> "The date of birth in this number is not a real date."
...>   {:error, :structure} -> "This number does not follow the issuing rules."
...> end
iex> message.(BrasilCartaoNacionalDeSaude.validate("§00 0000 0000 0005"))
"This number contains characters that are not allowed."
```

### 3. Keep the validated value

```elixir
iex> alias PublicProjects.BrasilCartaoNacionalDeSaude
iex> {:ok, id} = BrasilCartaoNacionalDeSaude.parse("700 0000 0000 0005")
iex> to_string(id)
"700000000000005"
iex> byte_size(to_string(id))
15
```

### 4. Normalize before storing

```elixir
iex> alias PublicProjects.BrasilCartaoNacionalDeSaude
iex> BrasilCartaoNacionalDeSaude.compact("700 0000 0000 0005")
"700000000000005"
```

### 5. Check many values at once

```elixir
iex> alias PublicProjects.BrasilCartaoNacionalDeSaude
iex> Enum.split_with(["700 0000 0000 0005", "§00 0000 0000 0005", ""], &BrasilCartaoNacionalDeSaude.valid?/1)
{["700 0000 0000 0005"], ["§00 0000 0000 0005", ""]}
```

### 6. Catch an invalid value

```elixir
iex> alias PublicProjects.BrasilCartaoNacionalDeSaude
iex> BrasilCartaoNacionalDeSaude.parse("§00 0000 0000 0005")
{:error, :characters}
iex> BrasilCartaoNacionalDeSaude.parse!("§00 0000 0000 0005")
** (PublicProjects.BrasilCartaoNacionalDeSaude.Error) characters that cannot appear in this identifier
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `:ok` |
| `700000000000006` | `{:error, :checksum}` |
| `300000000000005` | `{:error, :structure}` |
| `70000000000000` | `{:error, :length}` |
| `§00 0000 0000 0005` | `{:error, :characters}` |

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
| `validate(value)` | Check a value: `:ok`, or `{:error, kind}` naming the rule it broke. |
| `valid?(value)` | Check a value when only yes or no matters. |
| `compact(value)` | The normalized form that is validated and stored. |
| `parse(value)` | `{:ok, %PublicProjects.BrasilCartaoNacionalDeSaude{value: compact}}` or `{:error, kind}`. |
| `parse!(value)` | The validated `%PublicProjects.BrasilCartaoNacionalDeSaude{}`, or raises `PublicProjects.BrasilCartaoNacionalDeSaude.Error`. |
| `describe(kind)` | The fixed description of an error kind; it never contains any part of the input. |
| `%PublicProjects.BrasilCartaoNacionalDeSaude{}` | A validated value in its compact form; `to_string/1` gives the compact form; two spellings of one identifier give equal structs. |
| `PublicProjects.BrasilCartaoNacionalDeSaude.Error` | The exception raised by `parse!/1`; its `:kind` field is the rule broken. |
| kinds | `:characters`, `:length`, `:checksum`, `:date`, `:structure`. |

Every public function accepts any binary and never raises for one (except `parse!/1`, on purpose); a non-binary argument is a `FunctionClauseError`. Full documentation is in the module's `@doc` attributes (`h PublicProjects.BrasilCartaoNacionalDeSaude` in IEx).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the `@doc` documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiles with `--warnings-as-errors` and is `mix format` clean; byte-level ASCII tests, as the Rust crate's.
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
mix test                          # unit tests, doctests, worked examples and the README examples
mix compile --warnings-as-errors
mix format --check-formatted
```

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- [Specification](spec/index.md)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

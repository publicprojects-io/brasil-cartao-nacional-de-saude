# National Health Card (CNS) (Brazil)

Validate the **National Health Card (CNS)** of **Brazil** — Cartão Nacional de Saúde (CNS) (Brasil) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Brazil (Brasil), ISO 3166 code `BR` |
| Identifier | National Health Card (CNS) |
| Native name | Cartão Nacional de Saúde (CNS) |
| Example | `700 0000 0000 0005` (compact form `700000000000005`) |
| Check digit | yes, verified by every package |
| Error kinds reported | `Characters`, `Length`, `Structure`, `Checksum` |

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

**Where to find it:** Printed on the Cartão SUS (physical or digital health card) and required for any public health-system appointment, prescription, or vaccination record in Brazil.

## Format and validation rules

**Format:** Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

**Rules:** Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/brasil-cartao-nacional-de-saude-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/brasil-cartao-nacional-de-saude-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/brasil-cartao-nacional-de-saude-with-specifications/test-vectors.json)
- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`brasil-cartao-nacional-de-saude-c`](brasil-cartao-nacional-de-saude-c/) | [README](brasil-cartao-nacional-de-saude-c/README.md) | [spec](brasil-cartao-nacional-de-saude-c/spec/index.md) |
| C++ | [`brasil-cartao-nacional-de-saude-cpp`](brasil-cartao-nacional-de-saude-cpp/) | [README](brasil-cartao-nacional-de-saude-cpp/README.md) | [spec](brasil-cartao-nacional-de-saude-cpp/spec/index.md) |
| C# | [`brasil-cartao-nacional-de-saude-csharp`](brasil-cartao-nacional-de-saude-csharp/) | [README](brasil-cartao-nacional-de-saude-csharp/README.md) | [spec](brasil-cartao-nacional-de-saude-csharp/spec/index.md) |
| Elixir | [`brasil-cartao-nacional-de-saude-elixir`](brasil-cartao-nacional-de-saude-elixir/) | [README](brasil-cartao-nacional-de-saude-elixir/README.md) | [spec](brasil-cartao-nacional-de-saude-elixir/spec/index.md) |
| Go | [`brasil-cartao-nacional-de-saude-go`](brasil-cartao-nacional-de-saude-go/) | [README](brasil-cartao-nacional-de-saude-go/README.md) | [spec](brasil-cartao-nacional-de-saude-go/spec/index.md) |
| Java | [`brasil-cartao-nacional-de-saude-java`](brasil-cartao-nacional-de-saude-java/) | [README](brasil-cartao-nacional-de-saude-java/README.md) | [spec](brasil-cartao-nacional-de-saude-java/spec/index.md) |
| JavaScript | [`brasil-cartao-nacional-de-saude-javascript`](brasil-cartao-nacional-de-saude-javascript/) | [README](brasil-cartao-nacional-de-saude-javascript/README.md) | [spec](brasil-cartao-nacional-de-saude-javascript/spec/index.md) |
| Kotlin | [`brasil-cartao-nacional-de-saude-kotlin`](brasil-cartao-nacional-de-saude-kotlin/) | [README](brasil-cartao-nacional-de-saude-kotlin/README.md) | [spec](brasil-cartao-nacional-de-saude-kotlin/spec/index.md) |
| PHP | [`brasil-cartao-nacional-de-saude-php`](brasil-cartao-nacional-de-saude-php/) | [README](brasil-cartao-nacional-de-saude-php/README.md) | [spec](brasil-cartao-nacional-de-saude-php/spec/index.md) |
| Python | [`brasil-cartao-nacional-de-saude-python`](brasil-cartao-nacional-de-saude-python/) | [README](brasil-cartao-nacional-de-saude-python/README.md) | [spec](brasil-cartao-nacional-de-saude-python/spec/index.md) |
| Ruby | [`brasil-cartao-nacional-de-saude-ruby`](brasil-cartao-nacional-de-saude-ruby/) | [README](brasil-cartao-nacional-de-saude-ruby/README.md) | [spec](brasil-cartao-nacional-de-saude-ruby/spec/index.md) |
| Rust | [`brasil-cartao-nacional-de-saude-rust`](brasil-cartao-nacional-de-saude-rust/) | [README](brasil-cartao-nacional-de-saude-rust/README.md) | [spec](brasil-cartao-nacional-de-saude-rust/spec/index.md) |
| Swift | [`brasil-cartao-nacional-de-saude-swift`](brasil-cartao-nacional-de-saude-swift/) | [README](brasil-cartao-nacional-de-saude-swift/README.md) | [spec](brasil-cartao-nacional-de-saude-swift/spec/index.md) |
| TypeScript | [`brasil-cartao-nacional-de-saude-typescript`](brasil-cartao-nacional-de-saude-typescript/) | [README](brasil-cartao-nacional-de-saude-typescript/README.md) | [spec](brasil-cartao-nacional-de-saude-typescript/spec/index.md) |
| Zig | [`brasil-cartao-nacional-de-saude-zig`](brasil-cartao-nacional-de-saude-zig/) | [README](brasil-cartao-nacional-de-saude-zig/README.md) | [spec](brasil-cartao-nacional-de-saude-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).

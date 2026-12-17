# PublicProjects.BrasilCartaoNacionalDeSaude

Validate the **National Health Card (CNS)** of **Brazil** — Cartão Nacional de Saúde (CNS) (Brasil) — in C#.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C# twin of the Rust crate [`brasil-cartao-nacional-de-saude`](https://github.com/publicprojects-io/brasil-cartao-nacional-de-saude/tree/main/implementations/rust): same rules, same results.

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
dotnet add package PublicProjects.BrasilCartaoNacionalDeSaude
```

The package targets .NET 8 or later. Everything is in the `PublicProjects` namespace, under names unique to this identifier, so it can be used alongside the other identifier packages of this family.

## Quick start

```csharp
using PublicProjects;

// A well-formed value passes.
BrasilCartaoNacionalDeSaude.Validate("700 0000 0000 0005"); // null
BrasilCartaoNacionalDeSaude.IsValid("700 0000 0000 0005"); // true

// A malformed value fails with the rule it broke.
BrasilCartaoNacionalDeSaude.Validate("\u00a700 0000 0000 0005"); // BrasilCartaoNacionalDeSaudeError.Characters
```

## Tutorial

### 1. Validate what the user typed

```csharp
using PublicProjects;
using Xunit;

var typed = "700 0000 0000 0005";
if (BrasilCartaoNacionalDeSaude.Validate(typed) is null)
{
    // Accept the value.
}
Assert.True(BrasilCartaoNacionalDeSaude.IsValid(typed));
```

### 2. Tell the user what is wrong

```csharp
using PublicProjects;
using Xunit;

static string Message(BrasilCartaoNacionalDeSaudeError error) => error switch
{
        BrasilCartaoNacionalDeSaudeError.Characters => "This number contains characters that are not allowed.",
        BrasilCartaoNacionalDeSaudeError.Length => "This number has the wrong number of characters.",
        BrasilCartaoNacionalDeSaudeError.Checksum => "This number looks mistyped: its check digit does not match.",
        BrasilCartaoNacionalDeSaudeError.Date => "The date of birth in this number is not a real date.",
        BrasilCartaoNacionalDeSaudeError.Structure => "This number does not follow the issuing rules.",
    _ => "This number is not valid.",
};

var error = BrasilCartaoNacionalDeSaude.Validate("\u00a700 0000 0000 0005");
Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
```

### 3. Keep the validated value

```csharp
using PublicProjects;
using Xunit;

static string Record(BrasilCartaoNacionalDeSaude id) => $"stored {id.Value.Length} characters";

var id = BrasilCartaoNacionalDeSaude.Parse("700 0000 0000 0005");
Assert.Equal("700000000000005", id.Value);
Assert.Equal("stored 15 characters", Record(id));
```

### 4. Normalize before storing

```csharp
using PublicProjects;
using Xunit;

Assert.Equal("700000000000005", BrasilCartaoNacionalDeSaude.Compact("700 0000 0000 0005"));
```

### 5. Check many values at once

```csharp
using PublicProjects;
using Xunit;

string[] inputs = ["700 0000 0000 0005", "\u00a700 0000 0000 0005", ""];
var accepted = inputs.Where(BrasilCartaoNacionalDeSaude.IsValid).ToArray();
Assert.Equal(new[] { "700 0000 0000 0005" }, accepted);

var problems = inputs.Select(BrasilCartaoNacionalDeSaude.Validate).Where(error => error is not null).ToArray();
Assert.Equal(2, problems.Length);
```

### 6. Catch an invalid value

```csharp
using PublicProjects;
using Xunit;

var thrown = Assert.Throws<BrasilCartaoNacionalDeSaudeException>(() => BrasilCartaoNacionalDeSaude.Parse("\u00a700 0000 0000 0005"));
Assert.Equal(BrasilCartaoNacionalDeSaudeError.Characters, thrown.Error);
Assert.False(BrasilCartaoNacionalDeSaude.TryParse("\u00a700 0000 0000 0005", out _));
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `null` |
| `700000000000006` | `BrasilCartaoNacionalDeSaudeError.Checksum` |
| `300000000000005` | `BrasilCartaoNacionalDeSaudeError.Structure` |
| `70000000000000` | `BrasilCartaoNacionalDeSaudeError.Length` |
| `§00 0000 0000 0005` | `BrasilCartaoNacionalDeSaudeError.Characters` |

## Format

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

## Validation rules

Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `BrasilCartaoNacionalDeSaudeError.Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00 0000 0000 0005` |
| `BrasilCartaoNacionalDeSaudeError.Length` | too few or too many characters once separators are removed | `70000000000000` |
| `BrasilCartaoNacionalDeSaudeError.Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `300000000000005` |
| `BrasilCartaoNacionalDeSaudeError.Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `700000000000006` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `BrasilCartaoNacionalDeSaude.Validate(string) : BrasilCartaoNacionalDeSaudeError?` | Check a value; on failure, name the rule it broke. |
| `BrasilCartaoNacionalDeSaude.IsValid(string?) : bool` | Check a value when only yes or no matters. |
| `BrasilCartaoNacionalDeSaude.Compact(string) : string` | The normalized form that is validated and stored. |
| `BrasilCartaoNacionalDeSaude` | A validated value: `Parse` (throws), `TryParse`, `Value`, `ToString`, equality; implements `IParsable`. |
| `BrasilCartaoNacionalDeSaudeError` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`. |
| `BrasilCartaoNacionalDeSaude.Describe(BrasilCartaoNacionalDeSaudeError) : string` | A fixed description of each error kind. |
| `BrasilCartaoNacionalDeSaudeException` | Thrown by `Parse`; `Error` names the rule. Extends `FormatException`. |

A null string is a programming error, not invalid data: `Validate`, `Compact` and `Parse` throw `ArgumentNullException`, while `IsValid` and `TryParse` return false. Full documentation is in the XML documentation comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the XML documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Nullable reference types, warnings as errors, and the recommended .NET analyzers; trimming- and AOT-compatible.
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
dotnet test     # unit tests, worked examples and the README examples
dotnet pack -c Release
```

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- [Specification](spec/index.md)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

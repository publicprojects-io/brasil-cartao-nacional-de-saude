# brasil-cartao-nacional-de-saude-with-java

Validate the **National Health Card (CNS)** of **Brazil** — Cartão Nacional de Saúde (CNS) (Brasil) — in Java.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Java twin of the Rust crate [`brasil-cartao-nacional-de-saude`](https://github.com/publicprojects-io/brasil-cartao-nacional-de-saude/tree/main/implementations/rust): same rules, same results.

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

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>brasil-cartao-nacional-de-saude-with-java</artifactId>
  <version>0.1.0</version>
</dependency>
```

Gradle:

```kotlin
implementation("io.publicprojects:brasil-cartao-nacional-de-saude-with-java:0.1.0")
```

The package needs Java 17 or later. Its Java package is `io.publicprojects.brasil_cartao_nacional_de_saude` (the JPMS module has the same name), so it can be used alongside the other identifier packages of this family.

## Quick start

```java
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude;

// A well-formed value passes.
BrasilCartaoNacionalDeSaude.validate("700 0000 0000 0005"); // Optional.empty
BrasilCartaoNacionalDeSaude.isValid("700 0000 0000 0005"); // true

// A malformed value fails with the rule it broke.
BrasilCartaoNacionalDeSaude.validate("\u00a700 0000 0000 0005"); // Optional[CHARACTERS]
```

## Tutorial

### 1. Validate what the user typed

```java
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude;
import io.publicprojects.brasil_cartao_nacional_de_saude.ErrorKind;
import io.publicprojects.brasil_cartao_nacional_de_saude.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

String typed = "700 0000 0000 0005";
if (BrasilCartaoNacionalDeSaude.validate(typed).isEmpty()) {
    // Accept the value.
}
assertTrue(BrasilCartaoNacionalDeSaude.isValid(typed));
```

### 2. Tell the user what is wrong

```java
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude;
import io.publicprojects.brasil_cartao_nacional_de_saude.ErrorKind;
import io.publicprojects.brasil_cartao_nacional_de_saude.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
        case CHARACTERS -> "This number contains characters that are not allowed.";
        case LENGTH -> "This number has the wrong number of characters.";
        case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
        case DATE -> "The date of birth in this number is not a real date.";
        case STRUCTURE -> "This number does not follow the issuing rules.";
};

Optional<ErrorKind> error = BrasilCartaoNacionalDeSaude.validate("\u00a700 0000 0000 0005");
assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
```

### 3. Keep the validated value

```java
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude;
import io.publicprojects.brasil_cartao_nacional_de_saude.ErrorKind;
import io.publicprojects.brasil_cartao_nacional_de_saude.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

BrasilCartaoNacionalDeSaude id = BrasilCartaoNacionalDeSaude.parse("700 0000 0000 0005");
assertEquals("700000000000005", id.value());
assertEquals("stored 15 characters", "stored " + id.value().length() + " characters");
```

### 4. Normalize before storing

```java
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude;
import io.publicprojects.brasil_cartao_nacional_de_saude.ErrorKind;
import io.publicprojects.brasil_cartao_nacional_de_saude.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

assertEquals("700000000000005", BrasilCartaoNacionalDeSaude.compact("700 0000 0000 0005"));
```

### 5. Check many values at once

```java
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude;
import io.publicprojects.brasil_cartao_nacional_de_saude.ErrorKind;
import io.publicprojects.brasil_cartao_nacional_de_saude.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

List<String> inputs = List.of("700 0000 0000 0005", "\u00a700 0000 0000 0005", "");
List<String> accepted = inputs.stream().filter(BrasilCartaoNacionalDeSaude::isValid).toList();
assertEquals(List.of("700 0000 0000 0005"), accepted);

long problems = inputs.stream().map(BrasilCartaoNacionalDeSaude::validate).filter(Optional::isPresent).count();
assertEquals(2, problems);
```

### 6. Catch an invalid value

```java
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude;
import io.publicprojects.brasil_cartao_nacional_de_saude.ErrorKind;
import io.publicprojects.brasil_cartao_nacional_de_saude.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

IdentifierException thrown = assertThrows(IdentifierException.class, () -> BrasilCartaoNacionalDeSaude.parse("\u00a700 0000 0000 0005"));
assertEquals(ErrorKind.CHARACTERS, thrown.kind());
assertTrue(BrasilCartaoNacionalDeSaude.tryParse("\u00a700 0000 0000 0005").isEmpty());
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `700 0000 0000 0005` | `Optional.empty()` |
| `700000000000006` | `Optional.of(ErrorKind.CHECKSUM)` |
| `300000000000005` | `Optional.of(ErrorKind.STRUCTURE)` |
| `70000000000000` | `Optional.of(ErrorKind.LENGTH)` |
| `§00 0000 0000 0005` | `Optional.of(ErrorKind.CHARACTERS)` |

## Format

Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11 check across all 15 digits.

## Validation rules

Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15 down to 1 sum to a multiple of 11.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind.CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§00 0000 0000 0005` |
| `ErrorKind.LENGTH` | too few or too many characters once separators are removed | `70000000000000` |
| `ErrorKind.STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `300000000000005` |
| `ErrorKind.CHECKSUM` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `700000000000006` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `BrasilCartaoNacionalDeSaude.validate(String) : Optional<ErrorKind>` | Check a value; on failure, name the rule it broke. |
| `BrasilCartaoNacionalDeSaude.isValid(String) : boolean` | Check a value when only yes or no matters. |
| `BrasilCartaoNacionalDeSaude.compact(String) : String` | The normalized form that is validated and stored. |
| `BrasilCartaoNacionalDeSaude` | A validated value: `parse` (throws), `tryParse` (returns `Optional`), `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `IllegalArgumentException`. |

A null string is a programming error, not invalid data: every method throws `NullPointerException` for it. Full documentation is in the Javadoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Javadoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with `-Xlint:all -Werror`; the class is final and immutable.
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
mvn verify        # compile with all lint warnings as errors, then run the tests
mvn javadoc:javadoc
```

## References

- [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
- [Specification](spec/index.md)
- Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).

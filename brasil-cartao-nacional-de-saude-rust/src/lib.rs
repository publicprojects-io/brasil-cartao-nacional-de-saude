//! # National Health Card (CNS) — Brazil
//!
//! Validate the National Health Card (CNS) of Brazil (Cartão Nacional de Saúde (CNS)).
//!
//! Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN
//! NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers
//! starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11
//! check across all 15 digits.
//!
//! **Where to find it:** Printed on the Cartão SUS (physical or digital health card) and required
//! for any public health-system appointment, prescription, or vaccination record in Brazil.
//!
//! |  |  |
//! |---|---|
//! | Country | Brazil (Brasil), ISO 3166 code `BR` |
//! | Identifier | National Health Card (CNS) |
//! | Native name | Cartão Nacional de Saúde (CNS) |
//! | Check digit | yes, verified by this crate |
//! | Errors this crate can report | [`Error::Characters`], [`Error::Length`], [`Error::Structure`], [`Error::Checksum`] |
//!
//! ## Format
//!
//! Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN
//! NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers
//! starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11
//! check across all 15 digits.
//!
//! ## Validation rules
//!
//! Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15
//! down to 1 sum to a multiple of 11.
//!
//! The rules are tried in order and the first one broken is reported:
//!
//! - [`Error::Characters`]: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
//! - [`Error::Length`]: too few or too many characters once separators are removed.
//! - [`Error::Structure`]: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
//! - [`Error::Checksum`]: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
//!
//! A string that breaks a rule is invalid data, so it is reported, never repaired: nothing is
//! trimmed to length, padded, re-cased or guessed. A value that passes is well formed; it does not
//! prove that the identifier was issued, or that it belongs to the person presenting it.
//!
//! ## Normalization
//!
//! The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
//! See [`compact`].
//!
//! ## Quick start
//!
//! ```
//! use brasil_cartao_nacional_de_saude::{is_valid, validate, Error};
//!
//! assert_eq!(validate("700 0000 0000 0005"), Ok(()));
//! assert!(is_valid("700 0000 0000 0005"));
//! assert_eq!(validate("§00 0000 0000 0005"), Err(Error::Characters));
//! ```
//!
//! ## Handling errors
//!
//! Every [`Error`] variant names the rule that failed, so a form can say exactly what is wrong.
//!
//! ```
//! use brasil_cartao_nacional_de_saude::{validate, Error};
//!
//! match validate("700 0000 0000 0005") {
//!     Ok(()) => println!("valid"),
//!     Err(Error::Characters) => println!("characters: {error_text}", error_text = Error::Characters),
//!     Err(Error::Length) => println!("length: {error_text}", error_text = Error::Length),
//!     Err(Error::Structure) => println!("structure: {error_text}", error_text = Error::Structure),
//!     Err(Error::Checksum) => println!("checksum: {error_text}", error_text = Error::Checksum),
//!     Err(other) => println!("invalid: {other}"),
//! }
//! ```
//!
//! ## Keeping a validated value
//!
//! [`BrasilCartaoNacionalDeSaude`] holds an identifier that has passed [`validate`], in its
//! [`compact`] form, so code that
//! receives one never needs to validate it again.
//!
//! ```
//! use brasil_cartao_nacional_de_saude::BrasilCartaoNacionalDeSaude;
//!
//! let id: BrasilCartaoNacionalDeSaude = "700 0000 0000 0005".parse()?;
//! assert_eq!(id.as_str(), "700000000000005");
//! # Ok::<(), brasil_cartao_nacional_de_saude::Error>(())
//! ```
//!
//! ## Worked examples
//!
//! ```
//! use brasil_cartao_nacional_de_saude::{validate, Error};
//!
//! assert_eq!(validate("700 0000 0000 0005"), Ok(()));
//! assert_eq!(validate("700000000000006"), Err(Error::Checksum));
//! assert_eq!(validate("300000000000005"), Err(Error::Structure));
//! assert_eq!(validate("70000000000000"), Err(Error::Length));
//! assert_eq!(validate("§00 0000 0000 0005"), Err(Error::Characters));
//! ```
//!
//! ## Privacy
//!
//! A national identifier is personal data. Validate it where it is entered, store it only where
//! it is needed, and keep it out of logs, URLs and error messages. This crate never logs, stores or
//! transmits anything; [`Error`] values carry no part of the input.
//!
//! ## Specification
//!
//! The contract this crate implements, with every rule and worked example, is in `spec/index.md`
//! in the crate's source. The spec is the source of truth: a change to a rule changes the spec,
//! the code, this documentation and the tests together.
//!
//! ## References
//!
//! - [CPF number#Cartão Nacional de Saúde](https://en.wikipedia.org/wiki/CPF_number)
//! - Lily Design System `brasil-cartao-nacional-de-saude-input` and `brasil-cartao-nacional-de-saude-view` components, whose documented format
//!   and validator this crate follows.
//!
#![forbid(unsafe_code)]
#![deny(missing_docs)]
#![deny(clippy::pedantic)]

use core::fmt;
use core::str::FromStr;

/// Why an identifier failed validation: which rule it broke.
///
/// [`validate`] reports the first rule broken. The variants are the same in every identifier
/// crate of this family, so code that handles several identifiers can treat their errors alike.
/// An `Error` carries no part of the rejected input, so it is safe to log.
///
/// # Examples
///
/// ```
/// use brasil_cartao_nacional_de_saude::{validate, Error};
///
/// let error = validate("§00 0000 0000 0005").unwrap_err();
/// assert_eq!(error, Error::Characters);
/// assert_eq!(error.to_string(), "characters that cannot appear in this identifier");
/// ```
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum Error {
    /// Characters that cannot appear in this identifier. This crate reports it for a character
    /// outside the identifier's alphabet, such as a letter where only digits belong, a lower-case
    /// letter, or a symbol.
    ///
    /// ```
    /// assert_eq!(brasil_cartao_nacional_de_saude::validate("§00 0000 0000 0005"), Err(brasil_cartao_nacional_de_saude::Error::Characters));
    /// ```
    Characters,

    /// The wrong number of characters. This crate reports it for too few or too many characters
    /// once separators are removed.
    ///
    /// ```
    /// assert_eq!(brasil_cartao_nacional_de_saude::validate("70000000000000"), Err(brasil_cartao_nacional_de_saude::Error::Length));
    /// ```
    Length,

    /// The check digit or check letter does not match. This crate reports it for the check digit or
    /// check letter does not match the rest of the number, which usually means a typing mistake.
    ///
    /// ```
    /// assert_eq!(brasil_cartao_nacional_de_saude::validate("700000000000006"), Err(brasil_cartao_nacional_de_saude::Error::Checksum));
    /// ```
    Checksum,

    /// An embedded date of birth that is not a real calendar date. This identifier's rules never
    /// report this variant; it exists so that every identifier crate has the same error type.
    Date,

    /// Another structural rule of the scheme (an unassigned prefix, a reserved block, an impossible
    /// serial). This crate reports it for a rule of the scheme is broken, such as an unassigned
    /// prefix, a reserved block, a region code that does not exist, or a serial that is never
    /// issued.
    ///
    /// ```
    /// assert_eq!(brasil_cartao_nacional_de_saude::validate("300000000000005"), Err(brasil_cartao_nacional_de_saude::Error::Structure));
    /// ```
    Structure,
}

/// Writes a short lower-case description of the rule that failed, suitable for a log line or
/// as the basis of a user-facing message.
impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Characters => "characters that cannot appear in this identifier",
            Self::Length => "the wrong number of characters",
            Self::Checksum => "the check digit or check letter does not match",
            Self::Date => "an embedded date that is not a real calendar date",
            Self::Structure => "a structural rule of the scheme is broken",
        })
    }
}

/// `Error` is a standard error, so it works with `?`, `Box<dyn std::error::Error>` and error
/// reporting crates.
impl std::error::Error for Error {}

/// Short alias used by the validator below, so that each rule reads `Err(E::Checksum)`.
type E = Error;

/// Validates a National Health Card (CNS) (Brazil).
///
/// Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15
/// down to 1 sum to a multiple of 11.
///
/// The value is first reduced to its [`compact`] form; the rules then run in order and the
/// first one broken is returned.
///
/// # Arguments
///
/// * `value` — the identifier as typed or stored, with or without separators.
///
/// # Returns
///
/// `Ok(())` when every rule passes. A passing value is well formed; it is not proof that the
/// identifier was issued.
///
/// # Errors
///
/// - [`Error::Characters`]: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
/// - [`Error::Length`]: too few or too many characters once separators are removed.
/// - [`Error::Structure`]: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
/// - [`Error::Checksum`]: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
///
/// # Examples
///
/// ```
/// use brasil_cartao_nacional_de_saude::{validate, Error};
///
/// assert_eq!(validate("700 0000 0000 0005"), Ok(()));
/// assert_eq!(validate("§00 0000 0000 0005"), Err(Error::Characters));
/// ```
pub fn validate(value: &str) -> Result<(), Error> {
    // Separators are removed first, then the identifier's own rules run on what remains.
    validate_compact(&compact(value))
}

/// True when [`validate`] accepts the identifier.
///
/// Use it where only a yes or no is needed, such as filtering a list; use [`validate`] when the
/// reason for a rejection matters.
///
/// # Examples
///
/// ```
/// use brasil_cartao_nacional_de_saude::is_valid;
///
/// assert!(is_valid("700 0000 0000 0005"));
/// assert!(!is_valid(""));
/// ```
#[must_use]
pub fn is_valid(value: &str) -> bool {
    validate(value).is_ok()
}

/// A National Health Card (CNS) (Brazil) that has passed [`validate`], held in its
/// [`compact`] form.
///
/// The only ways to make one are [`BrasilCartaoNacionalDeSaude::parse`], [`str::parse`] and [`TryFrom<&str>`], and each
/// validates first, so holding a `BrasilCartaoNacionalDeSaude` proves the value is well formed. Equality, ordering
/// and hashing use the compact form, so two spellings of the same identifier compare equal.
///
/// # Examples
///
/// ```
/// use brasil_cartao_nacional_de_saude::BrasilCartaoNacionalDeSaude;
///
/// let id: BrasilCartaoNacionalDeSaude = "700 0000 0000 0005".parse()?;
/// assert_eq!(id.as_str(), "700000000000005");
/// assert_eq!(id.to_string(), "700000000000005");
/// # Ok::<(), brasil_cartao_nacional_de_saude::Error>(())
/// ```
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct BrasilCartaoNacionalDeSaude(String);

impl BrasilCartaoNacionalDeSaude {
    /// Validates the identifier and keeps its [`compact`] form.
    ///
    /// # Errors
    ///
    /// The first rule the identifier breaks, as an [`Error`]; see [`validate`].
    ///
    /// # Examples
    ///
    /// ```
    /// use brasil_cartao_nacional_de_saude::{BrasilCartaoNacionalDeSaude, Error};
    ///
    /// assert!(BrasilCartaoNacionalDeSaude::parse("700 0000 0000 0005").is_ok());
    /// assert_eq!(BrasilCartaoNacionalDeSaude::parse("§00 0000 0000 0005"), Err(Error::Characters));
    /// ```
    pub fn parse(value: &str) -> Result<Self, Error> {
        let normalized = compact(value);
        validate_compact(&normalized)?;
        Ok(Self(normalized))
    }

    /// The identifier in its [`compact`] form.
    ///
    /// # Examples
    ///
    /// ```
    /// let id = brasil_cartao_nacional_de_saude::BrasilCartaoNacionalDeSaude::parse("700 0000 0000 0005").unwrap();
    /// assert_eq!(id.as_str(), "700000000000005");
    /// ```
    #[must_use]
    pub fn as_str(&self) -> &str {
        &self.0
    }

    /// The identifier in its [`compact`] form, as an owned string.
    ///
    /// # Examples
    ///
    /// ```
    /// let id = brasil_cartao_nacional_de_saude::BrasilCartaoNacionalDeSaude::parse("700 0000 0000 0005").unwrap();
    /// assert_eq!(id.into_string(), "700000000000005");
    /// ```
    #[must_use]
    pub fn into_string(self) -> String {
        self.0
    }
}

/// Parses with [`BrasilCartaoNacionalDeSaude::parse`], so `"...".parse::<BrasilCartaoNacionalDeSaude>()` validates.
impl FromStr for BrasilCartaoNacionalDeSaude {
    type Err = Error;

    fn from_str(value: &str) -> Result<Self, Error> {
        Self::parse(value)
    }
}

/// Converts with [`BrasilCartaoNacionalDeSaude::parse`], so `BrasilCartaoNacionalDeSaude::try_from("...")` validates.
impl TryFrom<&str> for BrasilCartaoNacionalDeSaude {
    type Error = Error;

    fn try_from(value: &str) -> Result<Self, Error> {
        Self::parse(value)
    }
}

/// Writes the [`compact`] form, without separators.
impl fmt::Display for BrasilCartaoNacionalDeSaude {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

/// Borrows the [`compact`] form.
impl AsRef<str> for BrasilCartaoNacionalDeSaude {
    fn as_ref(&self) -> &str {
        &self.0
    }
}

/// The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
///
/// [`validate`] calls this first, and [`BrasilCartaoNacionalDeSaude`] stores its result. It never fails and never
/// panics: validation, not normalization, decides whether the value is acceptable. Applying it
/// twice gives the same result as applying it once.
///
/// # Examples
///
/// ```
/// assert_eq!(brasil_cartao_nacional_de_saude::compact("700 0000 0000 0005"), "700000000000005");
/// ```
#[must_use]
pub fn compact(value: &str) -> String {
    strip_separators(value)
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken. Every slice it takes is preceded by a character or
// length check, so slicing never splits a multi-byte character and never panics.

fn validate_compact(s: &str) -> Result<(), E> {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    check_digits(s, &[15])?;
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if !matches!(s.as_bytes()[0], b'1' | b'2' | b'7' | b'8' | b'9') {
        return Err(E::Structure);
    }
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    let weights: Vec<u32> = (1..=15).rev().collect();
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    if weighted_sum(&digits_of(s), &weights).is_multiple_of(11) {
        Ok(())
    } else {
        Err(E::Checksum)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier crate carries its own copy of the helpers it uses, so the
// crates share no code and have no dependencies.

/// The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
fn strip_separators(value: &str) -> String {
    value
        .chars()
        .filter(|c| !matches!(c, ' ' | '.' | '-' | '/'))
        .collect()
}

/// True when `s` is non-empty and every character is an ASCII digit.
fn is_digits(s: &str) -> bool {
    !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit())
}

/// Every character a digit (else `Characters`), and one of the allowed lengths (else `Length`).
fn check_digits(s: &str, lengths: &[usize]) -> Result<(), Error> {
    if !is_digits(s) {
        return Err(Error::Characters);
    }
    if !lengths.contains(&s.len()) {
        return Err(Error::Length);
    }
    Ok(())
}

/// The value of each character of an all-digit string.
fn digits_of(s: &str) -> Vec<u32> {
    s.bytes().map(|b| u32::from(b.wrapping_sub(b'0'))).collect()
}

/// The sum of each digit times its weight, over as many digits as there are weights.
fn weighted_sum(digits: &[u32], weights: &[u32]) -> u32 {
    digits.iter().zip(weights).map(|(d, w)| d * w).sum()
}

/// The README's code examples, compiled and run as doctests so that the README cannot drift
/// from the code.
#[cfg(doctest)]
#[doc = include_str!("../README.md")]
pub struct ReadmeDoctests;

#[cfg(test)]
mod tests {
    use super::*;

    /// The documented example is valid, and every constructor agrees with `validate`.
    #[test]
    fn example_is_valid() {
        assert_eq!(validate("700 0000 0000 0005"), Ok(()));
        assert!(is_valid("700 0000 0000 0005"));
        let id = BrasilCartaoNacionalDeSaude::parse("700 0000 0000 0005").unwrap();
        assert_eq!(id.as_str(), compact("700 0000 0000 0005"));
        assert_eq!(id.as_str(), "700000000000005");
        assert_eq!(id.to_string(), id.as_ref());
        assert_eq!(
            BrasilCartaoNacionalDeSaude::try_from("700 0000 0000 0005"),
            Ok(id.clone())
        );
        assert_eq!(
            "700 0000 0000 0005".parse::<BrasilCartaoNacionalDeSaude>(),
            Ok(id.clone())
        );
        assert_eq!(id.into_string(), compact("700 0000 0000 0005"));
    }

    /// Every worked example in the spec gives the documented result.
    #[test]
    fn worked_examples() {
        assert_eq!(validate("700 0000 0000 0005"), Ok(()));
        assert_eq!(validate("700000000000006"), Err(E::Checksum));
        assert_eq!(validate("300000000000005"), Err(E::Structure));
        assert_eq!(validate("70000000000000"), Err(E::Length));
        assert_eq!(validate("§00 0000 0000 0005"), Err(E::Characters));
    }

    /// Invariant: `compact` is idempotent, and validating a value or its compact form agrees.
    #[test]
    fn compact_is_idempotent() {
        for (value, _) in WORKED {
            let once = compact(value);
            assert_eq!(compact(&once), once);
            assert_eq!(validate(value), validate(&once));
        }
    }

    /// Invariant: validation is total. No input panics, including multi-byte characters at
    /// every position and strings of every length up to well past the identifier's.
    #[test]
    fn never_panics() {
        let example: Vec<char> = "700 0000 0000 0005".chars().collect();
        for i in 0..example.len() {
            for replacement in ['é', '€', '𝟘', '\u{0}', 'a', 'Z', '-', ' '] {
                let mut chars = example.clone();
                chars[i] = replacement;
                let value: String = chars.iter().collect();
                let _ = validate(&value);
                let _ = compact(&value);
            }
        }
        // A two-byte character in place of two one-byte characters keeps the byte length the
        // same, which catches a validator that checks the length in bytes and then slices.
        for i in 0..example.len().saturating_sub(1) {
            for replacement in ['é', 'ß', 'Ñ'] {
                let mut chars = example.clone();
                chars[i] = replacement;
                chars.remove(i + 1);
                let _ = validate(&chars.iter().collect::<String>());
            }
        }
        for n in 0..40 {
            for c in ['0', '9', 'A', 'é', '€', '§'] {
                let _ = validate(&c.to_string().repeat(n));
            }
        }
    }

    /// Invariant: an `Error` displays as a fixed description and never echoes the input.
    #[test]
    fn errors_do_not_echo_input() {
        let error = validate("§00 0000 0000 0005").unwrap_err();
        assert_eq!(error, E::Characters);
        assert!(!error.to_string().contains('§'));
        assert_eq!(
            E::Checksum.to_string(),
            "the check digit or check letter does not match"
        );
    }

    /// The worked examples, shared by the tests above.
    const WORKED: &[(&str, Result<(), Error>)] = &[
        ("700 0000 0000 0005", Ok(())),
        ("700000000000006", Err(Error::Checksum)),
        ("300000000000005", Err(Error::Structure)),
        ("70000000000000", Err(Error::Length)),
        ("§00 0000 0000 0005", Err(Error::Characters)),
    ];

    /// The `WORKED` table and the assertions in `worked_examples` agree.
    #[test]
    fn worked_table() {
        for (value, expected) in WORKED {
            assert_eq!(validate(value), *expected, "{value}");
        }
    }

    #[test]
    fn checks_the_weighted_sum() {
        // Changing the last digit of a valid number breaks the multiple-of-11 sum.
        assert_eq!(validate("700000000000006"), Err(E::Checksum));
        // A leading 3 is not a card type that is issued.
        assert_eq!(validate("300000000000005"), Err(E::Structure));
    }

    #[test]
    fn covers_worked_cases() {
        assert_eq!(validate("70000000000000"), Err(E::Length));
    }
}

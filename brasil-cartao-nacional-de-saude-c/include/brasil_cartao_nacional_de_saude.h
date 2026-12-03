/**
 * @file brasil_cartao_nacional_de_saude.h
 * @brief Validate the National Health Card (CNS) of Brazil (Cartão Nacional de Saúde (CNS)).
 *
 * Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN
 * NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers
 * starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11
 * check across all 15 digits.
 *
 * Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15
 * down to 1 sum to a multiple of 11.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS: a character outside the identifier's alphabet, such
 *   as a letter where only digits belong, a lower-case letter, or a symbol.
 * - BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH: too few or too many characters once separators are
 *   removed.
 * - BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE: a rule of the scheme is broken, such as an
 *   unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
 *   never issued.
 * - BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM: the check digit or check letter does not match the
 *   rest of the number, which usually means a typing mistake.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * Strings are NUL-terminated and read as bytes (UTF-8), exactly as the Rust crate reads its
 * &str. Every function is total: it returns for any string of any length and any bytes, never
 * reads or writes out of bounds, and keeps no state, so it is safe to call from any thread.
 *
 * This library is the C twin of the Rust crate brasil-cartao-nacional-de-saude: same rules, same
 * error kinds, same worked examples. The contract is in spec/index.md.
 */
#ifndef BRASIL_CARTAO_NACIONAL_DE_SAUDE_H
#define BRASIL_CARTAO_NACIONAL_DE_SAUDE_H

#include <stdbool.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

/**
 * The result of validation: BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK, or why the identifier failed (which
 * rule it broke).
 *
 * The error kinds are the same in every identifier library of this family, and match the Rust
 * crates' Error variants. Describe one with brasil_cartao_nacional_de_saude_describe(); the
 * description never contains any part of the input, so it is safe to log.
 */
typedef enum brasil_cartao_nacional_de_saude_result {
    /** Every rule passes: the value is well formed. */
    BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK = 0,
    /**
     * Characters: Characters that cannot appear in this identifier. For this identifier: a
     * character outside the identifier's alphabet, such as a letter where only digits belong, a
     * lower-case letter, or a symbol.
     */
    BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS = 1,
    /**
     * Length: The wrong number of characters. For this identifier: too few or too many characters
     * once separators are removed.
     */
    BRASIL_CARTAO_NACIONAL_DE_SAUDE_LENGTH = 2,
    /**
     * Checksum: The check digit or check letter does not match. For this identifier: the check
     * digit or check letter does not match the rest of the number, which usually means a typing
     * mistake.
     */
    BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHECKSUM = 3,
    /**
     * Date: An embedded date of birth that is not a real calendar date. Never reported by this
     * identifier; it exists so that every identifier package has the same error kinds.
     */
    BRASIL_CARTAO_NACIONAL_DE_SAUDE_DATE = 4,
    /**
     * Structure: Another structural rule of the scheme (an unassigned prefix, a reserved block, an
     * impossible serial). For this identifier: a rule of the scheme is broken, such as an
     * unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
     * never issued.
     */
    BRASIL_CARTAO_NACIONAL_DE_SAUDE_STRUCTURE = 5,
} brasil_cartao_nacional_de_saude_result;

/**
 * The size of brasil_cartao_nacional_de_saude_value::compact: longer than the compact form of any
 * valid value.
 */
#define BRASIL_CARTAO_NACIONAL_DE_SAUDE_VALUE_CAPACITY 64

/**
 * A National Health Card (CNS) (Brazil) that has passed brasil_cartao_nacional_de_saude_validate(),
 * held in its compact form. Make one with brasil_cartao_nacional_de_saude_parse(); two spellings of
 * one identifier give equal compact strings (compare them with strcmp).
 */
typedef struct brasil_cartao_nacional_de_saude_value {
    /** The compact form, NUL-terminated. */
    char compact[BRASIL_CARTAO_NACIONAL_DE_SAUDE_VALUE_CAPACITY];
} brasil_cartao_nacional_de_saude_value;

/**
 * Validates a National Health Card (CNS) (Brazil). The value is first reduced to its compact form
 * (see brasil_cartao_nacional_de_saude_compact()); the rules then run in order and the first one
 * broken is returned. A passing value is well formed; it is not proof that the identifier was
 * issued.
 *
 * @param value A NUL-terminated string, read as UTF-8 bytes. NULL is rejected as
 *              BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS.
 * @return BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK when every rule passes, otherwise the kind of the
 *     first rule broken.
 */
brasil_cartao_nacional_de_saude_result brasil_cartao_nacional_de_saude_validate(const char *value);

/**
 * True when brasil_cartao_nacional_de_saude_validate() returns BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK.
 *
 * @param value A NUL-terminated string, or NULL (which is not valid).
 */
bool brasil_cartao_nacional_de_saude_is_valid(const char *value);

/**
 * As brasil_cartao_nacional_de_saude_validate(), for a string given by its bytes and length rather
 * than NUL-terminated, so
 * it may contain NUL bytes (which no identifier allows).
 *
 * @param value  The bytes of the string; NULL is rejected as
 *               BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS.
 * @param length The number of bytes.
 */
brasil_cartao_nacional_de_saude_result brasil_cartao_nacional_de_saude_validate_n(const char *value, size_t length);

/**
 * True when brasil_cartao_nacional_de_saude_validate_n() returns
 * BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK.
 *
 * @param value  The bytes of the string, or NULL (which is not valid).
 * @param length The number of bytes.
 */
bool brasil_cartao_nacional_de_saude_is_valid_n(const char *value, size_t length);

/**
 * Writes the form that is validated and stored. The identifier with its separators (space, dot,
 * dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
 * decides whether a value is acceptable. Applying it twice gives the same result as applying it
 * once.
 *
 * It behaves like snprintf: it returns the length of the whole compact form (without the NUL)
 * and, when out_size is not zero, writes as much of it as fits in out_size - 1 bytes followed by
 * a NUL. The result was cut short exactly when the return value is out_size or more; a cut may
 * fall inside a multi-byte character. Nothing is written when out_size is zero.
 *
 * @param value    A NUL-terminated string; NULL compacts to the empty string.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t brasil_cartao_nacional_de_saude_compact(const char *value, char *out, size_t out_size);

/**
 * As brasil_cartao_nacional_de_saude_compact(), for a string given by its bytes and length rather
 * than NUL-terminated. A NUL
 * byte in the value is kept in the compact form like any other non-separator byte, so use the
 * returned length rather than strlen on the result.
 *
 * @param value    The bytes of the string; NULL compacts to the empty string.
 * @param length   The number of bytes.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t brasil_cartao_nacional_de_saude_compact_n(const char *value, size_t length, char *out, size_t out_size);

/**
 * Validates the value as brasil_cartao_nacional_de_saude_validate() does and, when it is valid,
 * keeps its compact form.
 *
 * @param value A NUL-terminated string, or NULL (rejected as
 *              BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS).
 * @param out   Receives the compact form when the result is BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK, and
 *              the empty string
 *              otherwise; NULL is rejected as BRASIL_CARTAO_NACIONAL_DE_SAUDE_CHARACTERS.
 * @return The same result as brasil_cartao_nacional_de_saude_validate().
 */
brasil_cartao_nacional_de_saude_result brasil_cartao_nacional_de_saude_parse(const char *value, brasil_cartao_nacional_de_saude_value *out);

/**
 * A short lower-case description of a result, the same text as the Rust crate's Display for
 * the matching Error (and "valid" for BRASIL_CARTAO_NACIONAL_DE_SAUDE_OK). It never contains any
 * part of the input.
 *
 * @param result A brasil_cartao_nacional_de_saude_result value.
 * @return A static string; "unknown result" for a value outside the enum.
 */
const char *brasil_cartao_nacional_de_saude_describe(brasil_cartao_nacional_de_saude_result result);

#ifdef __cplusplus
}
#endif

#endif /* BRASIL_CARTAO_NACIONAL_DE_SAUDE_H */

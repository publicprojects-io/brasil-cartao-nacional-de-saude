/**
 * # National Health Card (CNS) — Brazil
 *
 * Validate the National Health Card (CNS) of Brazil (Cartão Nacional de Saúde (CNS)).
 *
 * Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN
 * NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers
 * starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11
 * check across all 15 digits.
 *
 * **Where to find it:** Printed on the Cartão SUS (physical or digital health card) and required
 * for any public health-system appointment, prescription, or vaccination record in Brazil.
 *
 * | | |
 * |---|---|
 * | Country | Brazil (Brasil), ISO 3166 code `BR` |
 * | Identifier | National Health Card (CNS) |
 * | Native name | Cartão Nacional de Saúde (CNS) |
 * | Check digit | yes, verified by this package |
 *
 * ## Format
 *
 * Fifteen-digit number issued by Brazil's Sistema Único de Saúde (SUS), grouped as NNN NNNN NNNN
 * NNNN. Numbers starting 1 or 2 are definitive (linked to the national civil registry); numbers
 * starting 7, 8, or 9 are provisional. Both forms are validated with a weighted-sum Modulus-11
 * check across all 15 digits.
 *
 * ## Validation rules
 *
 * Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15
 * down to 1 sum to a multiple of 11.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 * - `"Checksum"`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * ## Example
 *
 * ```js
 * import { validate, BrasilCartaoNacionalDeSaude } from "@publicprojects/brasil-cartao-nacional-de-saude-with-javascript";
 *
 * validate("700 0000 0000 0005"); // { valid: true }
 * BrasilCartaoNacionalDeSaude.parse("700 0000 0000 0005").value; // "700000000000005"
 * ```
 *
 * This package is the JavaScript twin of the Rust crate `brasil-cartao-nacional-de-saude`: same
 * rules, same error
 * kinds, same worked examples. The contract is in `spec/index.md`.
 *
 * @module
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 *
 * - `"Characters"`: reported for a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: reported for too few or too many characters once separators are removed.
 * - `"Checksum"`: reported for the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 * - `"Date"`: never reported by this identifier.
 * - `"Structure"`: reported for a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 *
 * @typedef {"Characters" | "Length" | "Checksum" | "Date" | "Structure"} ErrorKind
 */

/**
 * The result of {@link validate}: valid, or invalid with the first rule broken.
 *
 * @typedef {{ readonly valid: true } | { readonly valid: false; readonly error: ErrorKind }} ValidationResult
 */

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. Suitable for a log line or as the basis of a user-facing message; it never contains
 * any part of the input.
 *
 * @example
 * ```js
 * ERROR_MESSAGES.Checksum; // "the check digit or check letter does not match"
 * ```
 *
 * @type {Readonly<Record<ErrorKind, string>>}
 */
export const ERROR_MESSAGES = Object.freeze({
    Characters: "characters that cannot appear in this identifier",
    Length: "the wrong number of characters",
    Checksum: "the check digit or check letter does not match",
    Date: "an embedded date that is not a real calendar date",
    Structure: "a structural rule of the scheme is broken",
});

/**
 * Thrown by {@link BrasilCartaoNacionalDeSaude.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 *
 * @example
 * ```js
 * try {
 *     BrasilCartaoNacionalDeSaude.parse("§00 0000 0000 0005");
 * } catch (error) {
 *     if (error instanceof IdentifierError) error.kind; // "Characters"
 * }
 * ```
 */
export class IdentifierError extends Error {
    /**
     * @param {ErrorKind} kind - The rule the value broke.
     */
    constructor(kind) {
        super(ERROR_MESSAGES[kind]);
        this.name = "IdentifierError";
        /**
         * The rule the value broke.
         *
         * @readonly
         * @type {ErrorKind}
         */
        this.kind = kind;
    }
}

/**
 * The one valid result, shared because it carries no data.
 *
 * @type {ValidationResult}
 */
const VALID = Object.freeze({ valid: true });

/**
 * A value that is not a string is a programming error, not invalid data, so it throws.
 *
 * @param {unknown} value - The argument to check.
 * @param {string} name - The function name, for the error message.
 * @returns {string} The value, now known to be a string.
 * @throws {TypeError} when `value` is not a string.
 */
function requireString(value, name) {
    if (typeof value !== "string") {
        throw new TypeError(`${name}: expected a string, got ${typeof value}`);
    }
    return value;
}

/**
 * Validates a National Health Card (CNS) (Brazil).
 *
 * Fifteen digits, starting 1 or 2 (definitive) or 7, 8 or 9 (provisional), whose digits times 15
 * down to 1 sum to a multiple of 11.
 *
 * The value is first reduced to its {@link compact} form; the rules then run in order and the
 * first one broken is returned. The errors this identifier can report, in that order:
 *
 * - `"Characters"`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - `"Length"`: too few or too many characters once separators are removed.
 * - `"Structure"`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
 * - `"Checksum"`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
 *
 * @example
 * ```js
 * validate("700 0000 0000 0005"); // { valid: true }
 * validate("§00 0000 0000 0005"); // { valid: false, error: "Characters" }
 * ```
 *
 * @param {string} value - The identifier as typed or stored, with or without separators.
 * @returns {ValidationResult} `{ valid: true }`, or `{ valid: false, error }` naming the first
 *   rule broken. A valid value is well formed; it is not proof that the identifier was issued.
 * @throws {TypeError} when `value` is not a string.
 */
export function validate(value) {
    // Separators are removed first, then the identifier's own rules run on what remains.
    const error = validateCompact(compactUnchecked(requireString(value, "validate")));
    return error === null ? VALID : Object.freeze({ valid: false, error });
}

/**
 * True when {@link validate} accepts the identifier. Use it where only a yes or no is needed,
 * such as filtering a list; use {@link validate} when the reason matters.
 *
 * @example
 * ```js
 * isValid("700 0000 0000 0005"); // true
 * isValid(""); // false
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {boolean} Whether the identifier is well formed.
 * @throws {TypeError} when `value` is not a string.
 */
export function isValid(value) {
    return validateCompact(compactUnchecked(requireString(value, "isValid"))) === null;
}

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * {@link validate} calls this first, and {@link BrasilCartaoNacionalDeSaude} stores its result. It never fails on
 * a string: validation, not normalization, decides whether a value is acceptable. Applying it
 * twice gives the same result as applying it once.
 *
 * @example
 * ```js
 * compact("700 0000 0000 0005"); // "700000000000005"
 * ```
 *
 * @param {string} value - The identifier as typed or stored.
 * @returns {string} The compact form.
 * @throws {TypeError} when `value` is not a string.
 */
export function compact(value) {
    return compactUnchecked(requireString(value, "compact"));
}

/** Proves that a call to the {@link BrasilCartaoNacionalDeSaude} constructor comes from this module. */
const CONSTRUCT = Symbol("BrasilCartaoNacionalDeSaude");

/**
 * A National Health Card (CNS) (Brazil) that has passed {@link validate}, held in its
 * {@link compact} form.
 *
 * The constructor is private: the only ways to make one are {@link BrasilCartaoNacionalDeSaude.parse} and
 * {@link BrasilCartaoNacionalDeSaude.tryParse}, and both validate first, so holding a `BrasilCartaoNacionalDeSaude` proves the value
 * is well formed. Two spellings of one identifier give equal values.
 *
 * @example
 * ```js
 * const id = BrasilCartaoNacionalDeSaude.parse("700 0000 0000 0005");
 * id.value; // "700000000000005"
 * String(id); // "700000000000005"
 * JSON.stringify({ id }); // "{\"id\":\"700000000000005\"}"
 * ```
 */
export class BrasilCartaoNacionalDeSaude {
    /** @type {string} */
    #value;

    /**
     * Private: use {@link BrasilCartaoNacionalDeSaude.parse} or {@link BrasilCartaoNacionalDeSaude.tryParse}.
     *
     * @private
     * @param {symbol} token - The module's private construction token.
     * @param {string} value - The compact form of a valid identifier.
     * @throws {TypeError} when called from outside this module.
     */
    constructor(token, value) {
        if (token !== CONSTRUCT) {
            throw new TypeError("BrasilCartaoNacionalDeSaude: use BrasilCartaoNacionalDeSaude.parse or BrasilCartaoNacionalDeSaude.tryParse");
        }
        this.#value = value;
    }

    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @example
     * ```js
     * BrasilCartaoNacionalDeSaude.parse("700 0000 0000 0005").value; // "700000000000005"
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {BrasilCartaoNacionalDeSaude} The validated identifier.
     * @throws {IdentifierError} naming the first rule broken; see {@link validate}.
     * @throws {TypeError} when `value` is not a string.
     */
    static parse(value) {
        const normalized = compactUnchecked(requireString(value, "BrasilCartaoNacionalDeSaude.parse"));
        const error = validateCompact(normalized);
        if (error !== null) throw new IdentifierError(error);
        return new BrasilCartaoNacionalDeSaude(CONSTRUCT, normalized);
    }

    /**
     * Like {@link BrasilCartaoNacionalDeSaude.parse}, but returns `undefined` instead of throwing for an invalid
     * value.
     *
     * @example
     * ```js
     * BrasilCartaoNacionalDeSaude.tryParse("§00 0000 0000 0005"); // undefined
     * ```
     *
     * @param {string} value - The identifier as typed or stored.
     * @returns {BrasilCartaoNacionalDeSaude | undefined} The validated identifier, or `undefined` when it is invalid.
     * @throws {TypeError} when `value` is not a string.
     */
    static tryParse(value) {
        const normalized = compactUnchecked(requireString(value, "BrasilCartaoNacionalDeSaude.tryParse"));
        return validateCompact(normalized) === null ? new BrasilCartaoNacionalDeSaude(CONSTRUCT, normalized) : undefined;
    }

    /**
     * The identifier in its {@link compact} form.
     *
     * @returns {string}
     */
    get value() {
        return this.#value;
    }

    /**
     * True when both hold the same identifier (compared in {@link compact} form).
     *
     * @param {unknown} other - The identifier to compare with.
     * @returns {boolean}
     */
    equals(other) {
        return other instanceof BrasilCartaoNacionalDeSaude && this.#value === other.#value;
    }

    /**
     * The {@link compact} form, without separators.
     *
     * @returns {string}
     */
    toString() {
        return this.#value;
    }

    /**
     * The {@link compact} form, so `JSON.stringify` writes the identifier as a string.
     *
     * @returns {string}
     */
    toJSON() {
        return this.#value;
    }
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken, or null when every rule passes. It returns exactly what the
// Rust crate's validator returns for the same input.

/**
 * The scheme's rules, applied in order to the compact form: the first rule broken, or `null`
 * when every rule passes. Returns exactly what the Rust crate's `validate_compact` returns.
 *
 * @param {string} s
 * @returns {ErrorKind | null}
 */
function validateCompact(s) {
    // Digits only (else Characters) and exactly fifteen of them (else Length).
    const e = checkDigits(s, [15]);
    if (e) return e;
    // The first digit tells the card type: 1 or 2 for a definitive card, 7, 8 or 9 for a
    // provisional one. Any other leading digit is not issued, so it is a Structure error.
    if (!["1", "2", "7", "8", "9"].includes(s[0] ?? "")) return "Structure";
    // Weights 15, 14, ..., 1 for positions 0 to 14; the check digit is folded into the sum.
    const weights = [15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
    // A valid CNS makes the weighted sum divisible by 11; otherwise a Checksum error.
    return weightedSum(digitsOf(s), weights) % 11 === 0 ? null : "Checksum";
}

/**
 * Separators removed; see the exported `compact`.
 *
 * @param {string} value
 * @returns {string}
 */
function compactUnchecked(value) {
    return stripSeparators(value);
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier package carries its own copy of the helpers it uses, so the
// packages share no code and have no dependencies.

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param {string} value
 * @returns {string}
 */
function stripSeparators(value) {
    return value.replace(/[ .\-/]/g, "");
}

/**
 * True when `s` is non-empty and every character is an ASCII digit.
 *
 * @param {string} s
 * @returns {boolean}
 */
function isDigits(s) {
    return /^[0-9]+$/.test(s);
}

/**
 * Every character a digit (else `"Characters"`), and one of the allowed lengths (else
 * `"Length"`); `null` when both hold.
 *
 * @param {string} s
 * @param {readonly number[]} lengths
 * @returns {ErrorKind | null}
 */
function checkDigits(s, lengths) {
    if (!isDigits(s)) return "Characters";
    if (!lengths.includes(s.length)) return "Length";
    return null;
}

/**
 * The value of each character of an all-digit string.
 *
 * @param {string} s
 * @returns {number[]}
 */
function digitsOf(s) {
    return Array.from(s, (c) => c.charCodeAt(0) - 48);
}

/**
 * The sum of each digit times its weight, over as many digits as both lists have.
 *
 * @param {readonly number[]} digits
 * @param {readonly number[]} weights
 * @returns {number}
 */
function weightedSum(digits, weights) {
    let sum = 0;
    const n = Math.min(digits.length, weights.length);
    for (let i = 0; i < n; i++) sum += (digits[i] ?? 0) * (weights[i] ?? 0);
    return sum;
}

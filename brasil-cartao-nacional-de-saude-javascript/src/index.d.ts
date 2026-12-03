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
 * @packageDocumentation
 */

/**
 * The rule an identifier broke. The kinds are the same in every identifier package of this
 * family, and match the Rust crates' `Error` variants.
 */
export type ErrorKind = "Characters" | "Length" | "Checksum" | "Date" | "Structure";

/** The result of {@link validate}: valid, or invalid with the first rule broken. */
export type ValidationResult =
    | { readonly valid: true }
    | { readonly valid: false; readonly error: ErrorKind };

/**
 * A short lower-case description of each {@link ErrorKind}, the same text as the Rust crate's
 * `Display`. It never contains any part of the input.
 */
export declare const ERROR_MESSAGES: {
    readonly Characters: "characters that cannot appear in this identifier";
    readonly Length: "the wrong number of characters";
    readonly Checksum: "the check digit or check letter does not match";
    readonly Date: "an embedded date that is not a real calendar date";
    readonly Structure: "a structural rule of the scheme is broken";
};

/**
 * Thrown by {@link BrasilCartaoNacionalDeSaude.parse} for a value that {@link validate} rejects. Its `kind` names
 * the rule broken and its `message` is {@link ERROR_MESSAGES}`[kind]`; neither contains any
 * part of the input, so it is safe to log.
 */
export declare class IdentifierError extends Error {
    /** The rule the value broke. */
    readonly kind: ErrorKind;
    /** @param kind - The rule the value broke. */
    constructor(kind: ErrorKind);
}

/**
 * Validates a National Health Card (CNS) (Brazil): `{ valid: true }`, or
 * `{ valid: false, error }` naming the first rule broken.
 *
 * @param value - The identifier as typed or stored, with or without separators.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * validate("700 0000 0000 0005"); // { valid: true }
 * validate("§00 0000 0000 0005"); // { valid: false, error: "Characters" }
 * ```
 */
export declare function validate(value: string): ValidationResult;

/**
 * True when {@link validate} accepts the identifier.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 */
export declare function isValid(value: string): boolean;

/**
 * The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
 *
 * @param value - The identifier as typed or stored.
 * @throws TypeError when `value` is not a string.
 *
 * @example
 * ```ts
 * compact("700 0000 0000 0005"); // "700000000000005"
 * ```
 */
export declare function compact(value: string): string;

/**
 * A National Health Card (CNS) (Brazil) that has passed {@link validate}, held in its
 * {@link compact} form. Make one with {@link BrasilCartaoNacionalDeSaude.parse} or {@link BrasilCartaoNacionalDeSaude.tryParse}.
 */
export declare class BrasilCartaoNacionalDeSaude {
    #private;
    private constructor();
    /**
     * Validates the identifier and keeps its {@link compact} form.
     *
     * @throws {@link IdentifierError} naming the first rule broken.
     * @throws TypeError when `value` is not a string.
     */
    static parse(value: string): BrasilCartaoNacionalDeSaude;
    /**
     * Like {@link BrasilCartaoNacionalDeSaude.parse}, but returns `undefined` instead of throwing for an
     * invalid value.
     *
     * @throws TypeError when `value` is not a string.
     */
    static tryParse(value: string): BrasilCartaoNacionalDeSaude | undefined;
    /** The identifier in its {@link compact} form. */
    get value(): string;
    /** True when both hold the same identifier (compared in {@link compact} form). */
    equals(other: unknown): boolean;
    /** The {@link compact} form, without separators. */
    toString(): string;
    /** The {@link compact} form, so `JSON.stringify` writes the identifier as a string. */
    toJSON(): string;
}

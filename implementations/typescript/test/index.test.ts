import { describe, expect, test } from "vitest";

import { compact, ERROR_MESSAGES, IdentifierError, isValid, validate, BrasilCartaoNacionalDeSaude, type ValidationResult } from "../src/index.js";

/** Every worked example in spec/index.md, with its documented result. */
const WORKED: ReadonlyArray<readonly [string, ValidationResult]> = [
    ["700 0000 0000 0005", { valid: true }],
    ["700000000000006", { valid: false, error: "Checksum" }],
    ["300000000000005", { valid: false, error: "Structure" }],
    ["70000000000000", { valid: false, error: "Length" }],
    ["§00 0000 0000 0005", { valid: false, error: "Characters" }],
];

describe("@publicprojects/brasil-cartao-nacional-de-saude-with-typescript", () => {
    test("the documented example is valid, and every constructor agrees with validate", () => {
        expect(validate("700 0000 0000 0005")).toEqual({ valid: true });
        expect(isValid("700 0000 0000 0005")).toBe(true);
        const id = BrasilCartaoNacionalDeSaude.parse("700 0000 0000 0005");
        expect(id.value).toBe(compact("700 0000 0000 0005"));
        expect(id.value).toBe("700000000000005");
        expect(String(id)).toBe(id.value);
        expect(JSON.parse(JSON.stringify(id))).toBe(id.value);
        expect(BrasilCartaoNacionalDeSaude.tryParse("700 0000 0000 0005")?.equals(id)).toBe(true);
        expect(id.equals(id)).toBe(true);
        expect(id.equals(BrasilCartaoNacionalDeSaude.parse(compact("700 0000 0000 0005")))).toBe(true);
        expect(id.equals(null)).toBe(false);
        expect(id.equals(undefined)).toBe(false);
        expect(id.equals(id.value)).toBe(false);
        expect(id.equals({})).toBe(false);
    });

    test.each(WORKED)("worked example %j", (value, expected) => {
        expect(validate(value)).toEqual(expected);
        expect(isValid(value)).toBe(expected.valid);
        if (expected.valid) {
            expect(BrasilCartaoNacionalDeSaude.parse(value).value).toBe(compact(value));
        } else {
            expect(() => BrasilCartaoNacionalDeSaude.parse(value)).toThrow(IdentifierError);
            try {
                BrasilCartaoNacionalDeSaude.parse(value);
            } catch (error) {
                expect((error as IdentifierError).kind).toBe(expected.error);
            }
            expect(BrasilCartaoNacionalDeSaude.tryParse(value)).toBeUndefined();
        }
    });

    test("compact is idempotent, and validating a value or its compact form agrees", () => {
        for (const [value] of WORKED) {
            const once = compact(value);
            expect(compact(once)).toBe(once);
            expect(validate(once)).toEqual(validate(value));
        }
    });

    test("validation is total: no string throws", () => {
        const example = [..."700 0000 0000 0005"];
        for (let i = 0; i < example.length; i++) {
            for (const replacement of ["é", "€", "𝟘", "\u0000", "a", "Z", "-", " "]) {
                const chars = [...example];
                chars[i] = replacement;
                expect(() => validate(chars.join(""))).not.toThrow();
                expect(() => compact(chars.join(""))).not.toThrow();
            }
        }
        for (let i = 0; i + 1 < example.length; i++) {
            for (const replacement of ["é", "ß", "Ñ"]) {
                const chars = [...example];
                chars.splice(i, 2, replacement);
                expect(() => validate(chars.join(""))).not.toThrow();
            }
        }
        for (let n = 0; n < 40; n++) {
            for (const c of ["0", "9", "A", "é", "€", "§"]) {
                expect(() => validate(c.repeat(n))).not.toThrow();
            }
        }
        expect(() => validate("\ud800" + "700 0000 0000 0005")).not.toThrow();
    });

    test("errors name the rule and never echo the input", () => {
        const result = validate("§00 0000 0000 0005");
        expect(result).toEqual({ valid: false, error: "Characters" });
        expect(() => BrasilCartaoNacionalDeSaude.parse("§00 0000 0000 0005")).toThrow(IdentifierError);
        try {
            BrasilCartaoNacionalDeSaude.parse("§00 0000 0000 0005");
        } catch (error) {
            expect(error).toBeInstanceOf(IdentifierError);
            expect((error as IdentifierError).kind).toBe("Characters");
            expect((error as IdentifierError).message).toBe(ERROR_MESSAGES.Characters);
            expect((error as IdentifierError).message).not.toContain("§");
        }
        expect(BrasilCartaoNacionalDeSaude.tryParse("§00 0000 0000 0005")).toBeUndefined();
        expect(ERROR_MESSAGES.Checksum).toBe("the check digit or check letter does not match");
        expect(Object.isFrozen(ERROR_MESSAGES)).toBe(true);
    });

    test("a value that is not a string is a programming error", () => {
        expect(() => validate(42 as unknown as string)).toThrow(/^validate:/);
        expect(() => isValid(42 as unknown as string)).toThrow(/^isValid:/);
        expect(() => compact(null as unknown as string)).toThrow(/^compact:/);
        expect(() => BrasilCartaoNacionalDeSaude.parse(undefined as unknown as string)).toThrow(/^BrasilCartaoNacionalDeSaude\.parse:/);
        expect(() => BrasilCartaoNacionalDeSaude.tryParse(undefined as unknown as string)).toThrow(/^BrasilCartaoNacionalDeSaude\.tryParse:/);
    });
});

describe("@publicprojects/brasil-cartao-nacional-de-saude-with-typescript: scheme-specific cases", () => {
    test("checks the weighted sum", () => {
        // Changing the last digit of a valid number breaks the multiple-of-11 sum.
        expect(validate("700000000000006")).toEqual({ valid: false, error: "Checksum" });
        // A leading 3 is not a card type that is issued.
        expect(validate("300000000000005")).toEqual({ valid: false, error: "Structure" });
    });

    test("covers worked cases", () => {
        expect(validate("70000000000000")).toEqual({ valid: false, error: "Length" });
    });
});

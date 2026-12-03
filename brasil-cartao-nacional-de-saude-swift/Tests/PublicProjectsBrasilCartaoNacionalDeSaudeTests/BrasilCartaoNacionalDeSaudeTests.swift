import Foundation
import XCTest
import PublicProjectsBrasilCartaoNacionalDeSaude

final class BrasilCartaoNacionalDeSaudeTests: XCTestCase {
    /// Every worked example in spec/index.md, with its documented result (nil when valid).
    let worked: [(String, ErrorKind?)] = [
        ("700 0000 0000 0005", nil),
        ("700000000000006", .checksum),
        ("300000000000005", .structure),
        ("70000000000000", .length),
        ("§00 0000 0000 0005", .characters),
    ]

    /// Asserts the result of `validate` for one value; nil means valid.
    func expect(_ value: String, _ want: ErrorKind?, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(BrasilCartaoNacionalDeSaude.validate(value), want, "validate(\(value.debugDescription))", file: file, line: line)
    }

    /// Asserts that two strings have the same UTF-8 bytes (String == would allow canonical
    /// equivalents).
    func sameBytes(_ a: String, _ b: String, file: StaticString = #filePath, line: UInt = #line) {
        XCTAssertEqual(Array(a.utf8), Array(b.utf8), "\(a.debugDescription) != \(b.debugDescription)", file: file, line: line)
    }

    func testExampleIsValidAndEveryConstructorAgrees() throws {
        expect("700 0000 0000 0005", nil)
        XCTAssertTrue(BrasilCartaoNacionalDeSaude.isValid("700 0000 0000 0005"))
        let id = try BrasilCartaoNacionalDeSaude.parse("700 0000 0000 0005")
        sameBytes(id.value, BrasilCartaoNacionalDeSaude.compact("700 0000 0000 0005"))
        sameBytes(id.value, "700000000000005")
        sameBytes(id.description, id.value)
        XCTAssertEqual(BrasilCartaoNacionalDeSaude("700 0000 0000 0005"), id)
        XCTAssertEqual(BrasilCartaoNacionalDeSaude(id.description), id)
        XCTAssertEqual(try BrasilCartaoNacionalDeSaude.parse(BrasilCartaoNacionalDeSaude.compact("700 0000 0000 0005")), id, "two spellings of one identifier differ")
        XCTAssertEqual(Set([id, try BrasilCartaoNacionalDeSaude.parse(BrasilCartaoNacionalDeSaude.compact("700 0000 0000 0005"))]).count, 1)
        XCTAssertFalse(id < id)
        let data = try JSONEncoder().encode([id])
        let encoder = JSONEncoder()
        encoder.outputFormatting = .withoutEscapingSlashes
        XCTAssertEqual(String(decoding: try encoder.encode([id]), as: UTF8.self), "[\"700000000000005\"]")
        XCTAssertEqual(try JSONDecoder().decode([BrasilCartaoNacionalDeSaude].self, from: data), [id])
        XCTAssertThrowsError(try JSONDecoder().decode([BrasilCartaoNacionalDeSaude].self, from: Data("[\"§00 0000 0000 0005\"]".utf8)))
    }

    func testWorkedExamples() {
        for (value, want) in worked {
            expect(value, want)
            XCTAssertEqual(BrasilCartaoNacionalDeSaude.isValid(value), want == nil, "isValid(\(value.debugDescription)) disagrees with validate")
            XCTAssertEqual(BrasilCartaoNacionalDeSaude(value) == nil, want != nil)
            do {
                let id = try BrasilCartaoNacionalDeSaude.parse(value)
                XCTAssertNil(want, "parse(\(value.debugDescription)) accepted")
                sameBytes(id.value, BrasilCartaoNacionalDeSaude.compact(value))
            } catch {
                XCTAssertEqual(error as? ErrorKind, want, "parse(\(value.debugDescription)) threw \(error)")
            }
        }
    }

    func testCompactIsIdempotent() {
        for (value, want) in worked {
            let once = BrasilCartaoNacionalDeSaude.compact(value)
            sameBytes(BrasilCartaoNacionalDeSaude.compact(once), once)
            expect(once, want)
        }
    }

    func testValidationIsTotal() {
        let scalars = Array("700 0000 0000 0005".unicodeScalars)
        let replacements: [Unicode.Scalar] = ["é", "€", "𝟘", "\u{0}", "a", "Z", "-", " ", "\u{301}"]
        for i in scalars.indices {
            for r in replacements {
                var copied = scalars
                copied[i] = r
                let value = String(String.UnicodeScalarView(copied))
                _ = BrasilCartaoNacionalDeSaude.validate(value)
                _ = BrasilCartaoNacionalDeSaude.compact(value)
                _ = BrasilCartaoNacionalDeSaude(value)
            }
        }
        for i in 0..<max(scalars.count - 1, 0) {
            for r in ["é", "ß", "Ñ", "𝟘", "e\u{301}", "🇬🇧"] {
                let value = String(String.UnicodeScalarView(scalars[..<i])) + r + String(String.UnicodeScalarView(scalars[(i + 2)...]))
                _ = BrasilCartaoNacionalDeSaude.validate(value)
            }
        }
        for n in 0..<40 {
            for c in ["0", "9", "A", "é", "€", "§"] {
                _ = BrasilCartaoNacionalDeSaude.validate(String(repeating: c, count: n))
            }
        }
        // Swift strings are always valid Unicode; decoding invalid UTF-8 gives U+FFFD.
        _ = BrasilCartaoNacionalDeSaude.validate(String(decoding: [0xFF, 0xFE], as: UTF8.self))
    }

    func testErrorsNameTheRuleAndNeverEchoTheInput() {
        let error = BrasilCartaoNacionalDeSaude.validate("§00 0000 0000 0005")
        XCTAssertEqual(error, .characters)
        XCTAssertEqual(error?.description, "characters that cannot appear in this identifier")
        XCTAssertFalse(String(describing: error).contains("§"))
        XCTAssertEqual(ErrorKind.checksum.description, "the check digit or check letter does not match")
        XCTAssertEqual(ErrorKind.allCases.map(\.rawValue), ["Characters", "Length", "Checksum", "Date", "Structure"])
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    func testChecksTheWeightedSum() {
        // Changing the last digit of a valid number breaks the multiple-of-11 sum.
        expect("700000000000006", .checksum)
        // A leading 3 is not a card type that is issued.
        expect("300000000000005", .structure)
    }

    func testCoversWorkedCases() {
        expect("70000000000000", .length)
    }
}

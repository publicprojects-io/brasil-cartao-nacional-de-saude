package io.publicprojects.brasil_cartao_nacional_de_saude

import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude.Companion.compact
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude.Companion.isValid
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude.Companion.parse
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude.Companion.parseOrNull
import io.publicprojects.brasil_cartao_nacional_de_saude.BrasilCartaoNacionalDeSaude.Companion.validate
import kotlin.test.Test
import kotlin.test.assertEquals
import kotlin.test.assertFailsWith
import kotlin.test.assertFalse
import kotlin.test.assertNotNull
import kotlin.test.assertNull
import kotlin.test.assertTrue

class BrasilCartaoNacionalDeSaudeTest {
    /** Every worked example in spec/index.md, with its documented result (null when valid). */
    private val worked: List<Pair<String, ErrorKind?>> = listOf(
            "700 0000 0000 0005" to null,
            "700000000000006" to ErrorKind.CHECKSUM,
            "300000000000005" to ErrorKind.STRUCTURE,
            "70000000000000" to ErrorKind.LENGTH,
            "\u00a700 0000 0000 0005" to ErrorKind.CHARACTERS,
    )

    /** Asserts the result of validate for one value; a null expected kind means valid. */
    private fun expect(value: String, expected: ErrorKind?) {
        assertEquals(expected, validate(value), value)
    }

    @Test
    fun exampleIsValidAndEveryConstructorAgrees() {
        expect("700 0000 0000 0005", null)
        assertTrue(isValid("700 0000 0000 0005"))
        val id = parse("700 0000 0000 0005")
        assertEquals(compact("700 0000 0000 0005"), id.value)
        assertEquals("700000000000005", id.value)
        assertEquals(id.value, id.toString())
        assertEquals(id, parseOrNull("700 0000 0000 0005"))
        assertEquals(id.hashCode(), assertNotNull(parseOrNull("700 0000 0000 0005")).hashCode())
        assertEquals(0, id.compareTo(parse("700 0000 0000 0005")))
    }

    @Test
    fun workedExamples() {
        for ((value, expected) in worked) {
            expect(value, expected)
            assertEquals(expected == null, isValid(value), value)
            if (expected == null) {
                assertEquals(compact(value), parse(value).value, value)
            } else {
                val thrown = assertFailsWith<IdentifierException>(value) { parse(value) }
                assertEquals(expected, thrown.kind, value)
                assertNull(parseOrNull(value), value)
            }
        }
    }

    @Test
    fun compactIsIdempotent() {
        for ((value, expected) in worked) {
            val once = compact(value)
            assertEquals(once, compact(once), value)
            expect(once, expected)
        }
    }

    @Test
    fun validationIsTotal() {
        val chars = "700 0000 0000 0005".codePoints().toArray().map { String(Character.toChars(it)) }
        for (i in chars.indices) {
            for (replacement in listOf("\u00e9", "\u20ac", "\ud835\udfd8", "\u0000", "a", "Z", "-", " ")) {
                val value = chars.toMutableList().also { it[i] = replacement }.joinToString("")
                validate(value)
                compact(value)
            }
        }
        for (i in 0 until chars.size - 1) {
            for (replacement in listOf("\u00e9", "\u00df", "\u00d1", "\ud835\udfd8")) {
                val value = chars.subList(0, i).joinToString("") + replacement +
                    chars.subList(i + 2, chars.size).joinToString("")
                validate(value)
            }
        }
        for (n in 0 until 40) {
            for (c in listOf("0", "9", "A", "\u00e9", "\u20ac", "\u00a7")) {
                validate(c.repeat(n))
            }
        }
    }

    @Test
    fun errorsNameTheRuleAndNeverEchoTheInput() {
        expect("\u00a700 0000 0000 0005", ErrorKind.CHARACTERS)
        val thrown = assertFailsWith<IdentifierException> { parse("\u00a700 0000 0000 0005") }
        assertEquals(ErrorKind.CHARACTERS, thrown.kind)
        assertEquals(ErrorKind.CHARACTERS.description, thrown.message)
        assertFalse(assertNotNull(thrown.message).contains("\u00a7"))
        assertEquals("the check digit or check letter does not match", ErrorKind.CHECKSUM.description)
        assertEquals(
            listOf(ErrorKind.CHARACTERS, ErrorKind.LENGTH, ErrorKind.CHECKSUM, ErrorKind.DATE, ErrorKind.STRUCTURE),
            ErrorKind.entries.toList(),
        )
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    @Test
    fun checksTheWeightedSum() {
        // Changing the last digit of a valid number breaks the multiple-of-11 sum.
        expect("700000000000006", ErrorKind.CHECKSUM)
        // A leading 3 is not a card type that is issued.
        expect("300000000000005", ErrorKind.STRUCTURE)
    }

    @Test
    fun coversWorkedCases() {
        expect("70000000000000", ErrorKind.LENGTH)
    }
}

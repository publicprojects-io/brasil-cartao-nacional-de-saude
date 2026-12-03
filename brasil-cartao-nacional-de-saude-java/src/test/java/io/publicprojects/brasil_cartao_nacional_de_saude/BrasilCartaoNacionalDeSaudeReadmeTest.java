// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
package io.publicprojects.brasil_cartao_nacional_de_saude;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class BrasilCartaoNacionalDeSaudeReadmeTest {
    /** README: 1. Validate what the user typed */
    @Test
    void tutorial1() {
        String typed = "700 0000 0000 0005";
        if (BrasilCartaoNacionalDeSaude.validate(typed).isEmpty()) {
            // Accept the value.
        }
        assertTrue(BrasilCartaoNacionalDeSaude.isValid(typed));
    }

    /** README: 2. Tell the user what is wrong */
    @Test
    void tutorial2() {
        java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
                case CHARACTERS -> "This number contains characters that are not allowed.";
                case LENGTH -> "This number has the wrong number of characters.";
                case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
                case DATE -> "The date of birth in this number is not a real date.";
                case STRUCTURE -> "This number does not follow the issuing rules.";
        };

        Optional<ErrorKind> error = BrasilCartaoNacionalDeSaude.validate("\u00a700 0000 0000 0005");
        assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
    }

    /** README: 3. Keep the validated value */
    @Test
    void tutorial3() {
        BrasilCartaoNacionalDeSaude id = BrasilCartaoNacionalDeSaude.parse("700 0000 0000 0005");
        assertEquals("700000000000005", id.value());
        assertEquals("stored 15 characters", "stored " + id.value().length() + " characters");
    }

    /** README: 4. Normalize before storing */
    @Test
    void tutorial4() {
        assertEquals("700000000000005", BrasilCartaoNacionalDeSaude.compact("700 0000 0000 0005"));
    }

    /** README: 5. Check many values at once */
    @Test
    void tutorial5() {
        List<String> inputs = List.of("700 0000 0000 0005", "\u00a700 0000 0000 0005", "");
        List<String> accepted = inputs.stream().filter(BrasilCartaoNacionalDeSaude::isValid).toList();
        assertEquals(List.of("700 0000 0000 0005"), accepted);

        long problems = inputs.stream().map(BrasilCartaoNacionalDeSaude::validate).filter(Optional::isPresent).count();
        assertEquals(2, problems);
    }

    /** README: 6. Catch an invalid value */
    @Test
    void tutorial6() {
        IdentifierException thrown = assertThrows(IdentifierException.class, () -> BrasilCartaoNacionalDeSaude.parse("\u00a700 0000 0000 0005"));
        assertEquals(ErrorKind.CHARACTERS, thrown.kind());
        assertTrue(BrasilCartaoNacionalDeSaude.tryParse("\u00a700 0000 0000 0005").isEmpty());
    }
}

<?php

// The README's code examples, run as tests (with checked output) so that the README cannot drift
// from the code. Generated from the same snippets as the README.

declare(strict_types=1);

namespace PublicProjects\BrasilCartaoNacionalDeSaude\Tests;

use PHPUnit\Framework\TestCase;
use PublicProjects\BrasilCartaoNacionalDeSaude\ErrorKind;
use PublicProjects\BrasilCartaoNacionalDeSaude\IdentifierException;
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;

final class ReadmeTest extends TestCase
{
    /**
     * README: 1. Validate what the user typed
     */
    public function testTutorial1(): void
    {
        $this->expectOutputString("accepted\u{a}");

        $typed = '700 0000 0000 0005';
        if (BrasilCartaoNacionalDeSaude::validate($typed) === null) {
            // Accept the value.
            echo "accepted\n";
        }
    }

    /**
     * README: 2. Tell the user what is wrong
     */
    public function testTutorial2(): void
    {
        $this->expectOutputString("This number contains characters that are not allowed.\u{a}");

        $message = fn (ErrorKind $error): string => match ($error) {
            ErrorKind::Characters => 'This number contains characters that are not allowed.',
            ErrorKind::Length => 'This number has the wrong number of characters.',
            ErrorKind::Checksum => 'This number looks mistyped: its check digit does not match.',
            ErrorKind::Date => 'The date of birth in this number is not a real date.',
            ErrorKind::Structure => 'This number does not follow the issuing rules.',
        };

        $error = BrasilCartaoNacionalDeSaude::validate('§00 0000 0000 0005');
        if ($error !== null) {
            echo $message($error), "\n";
        }
    }

    /**
     * README: 3. Keep the validated value
     */
    public function testTutorial3(): void
    {
        $this->expectOutputString("700000000000005\u{a}stored 15 characters\u{a}");

        $id = BrasilCartaoNacionalDeSaude::parse('700 0000 0000 0005');
        echo $id, "\n";
        echo 'stored ', strlen($id->value()), " characters\n";
    }

    /**
     * README: 4. Normalize before storing
     */
    public function testTutorial4(): void
    {
        $this->expectOutputString("700000000000005\u{a}");

        echo BrasilCartaoNacionalDeSaude::compact('700 0000 0000 0005'), "\n";
    }

    /**
     * README: 5. Check many values at once
     */
    public function testTutorial5(): void
    {
        $this->expectOutputString("1 2\u{a}");

        $inputs = ['700 0000 0000 0005', '§00 0000 0000 0005', ''];
        $accepted = array_values(array_filter($inputs, BrasilCartaoNacionalDeSaude::isValid(...)));
        $problems = count($inputs) - count($accepted);
        echo count($accepted), ' ', $problems, "\n";
    }

    /**
     * README: 6. Catch an invalid value
     */
    public function testTutorial6(): void
    {
        $this->expectOutputString("Characters\u{a}characters that cannot appear in this identifier\u{a}null\u{a}");

        try {
            BrasilCartaoNacionalDeSaude::parse('§00 0000 0000 0005');
        } catch (IdentifierException $e) {
            echo $e->kind()->name, "\n";
            echo $e->getMessage(), "\n";
        }
        echo BrasilCartaoNacionalDeSaude::tryParse('§00 0000 0000 0005') === null ? 'null' : 'parsed', "\n";
    }
}

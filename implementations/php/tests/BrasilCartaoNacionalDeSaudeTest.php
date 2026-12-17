<?php

declare(strict_types=1);

namespace PublicProjects\BrasilCartaoNacionalDeSaude\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\BrasilCartaoNacionalDeSaude\ErrorKind;
use PublicProjects\BrasilCartaoNacionalDeSaude\IdentifierException;
use PublicProjects\BrasilCartaoNacionalDeSaude\BrasilCartaoNacionalDeSaude;

final class BrasilCartaoNacionalDeSaudeTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['700 0000 0000 0005', null],
            ['700000000000006', ErrorKind::Checksum],
            ['300000000000005', ErrorKind::Structure],
            ['70000000000000', ErrorKind::Length],
            ['§00 0000 0000 0005', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, BrasilCartaoNacionalDeSaude::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('700 0000 0000 0005', null);
        self::assertTrue(BrasilCartaoNacionalDeSaude::isValid('700 0000 0000 0005'));
        $id = BrasilCartaoNacionalDeSaude::parse('700 0000 0000 0005');
        self::assertSame(BrasilCartaoNacionalDeSaude::compact('700 0000 0000 0005'), $id->value());
        self::assertSame('700000000000005', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = BrasilCartaoNacionalDeSaude::tryParse('700 0000 0000 0005');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(BrasilCartaoNacionalDeSaude::parse(BrasilCartaoNacionalDeSaude::compact('700 0000 0000 0005'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"700000000000005"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, BrasilCartaoNacionalDeSaude::isValid($value));
        if ($expected === null) {
            self::assertSame(BrasilCartaoNacionalDeSaude::compact($value), BrasilCartaoNacionalDeSaude::parse($value)->value());
        } else {
            try {
                BrasilCartaoNacionalDeSaude::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(BrasilCartaoNacionalDeSaude::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = BrasilCartaoNacionalDeSaude::compact($value);
        self::assertSame($once, BrasilCartaoNacionalDeSaude::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', '700 0000 0000 0005', -1, PREG_SPLIT_NO_EMPTY);
        self::assertIsArray($chars);
        $n = count($chars);
        $values = [];
        for ($i = 0; $i < $n; $i++) {
            foreach (['é', '€', '𝟘', "\0", 'a', 'Z', '-', ' '] as $replacement) {
                $copy = $chars;
                $copy[$i] = $replacement;
                $values[] = implode('', $copy);
            }
        }
        for ($i = 0; $i + 1 < $n; $i++) {
            foreach (['é', 'ß', 'Ñ', '𝟘'] as $replacement) {
                $values[] = implode('', array_slice($chars, 0, $i)) . $replacement . implode('', array_slice($chars, $i + 2));
            }
        }
        for ($k = 0; $k < 40; $k++) {
            foreach (['0', '9', 'A', 'é', '€', '§'] as $c) {
                $values[] = str_repeat($c, $k);
            }
        }
        // Invalid UTF-8 is a PHP string too.
        $values[] = "\xff\xfe";
        foreach ($values as $value) {
            $result = BrasilCartaoNacionalDeSaude::validate($value);
            self::assertSame($result === null, BrasilCartaoNacionalDeSaude::isValid($value));
            $once = BrasilCartaoNacionalDeSaude::compact($value);
            self::assertSame($once, BrasilCartaoNacionalDeSaude::compact($once));
            self::assertSame($result, BrasilCartaoNacionalDeSaude::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§00 0000 0000 0005', ErrorKind::Characters);
        try {
            BrasilCartaoNacionalDeSaude::parse('§00 0000 0000 0005');
            self::fail('parse accepted an invalid value');
        } catch (IdentifierException $e) {
            self::assertSame(ErrorKind::Characters, $e->kind());
            self::assertSame(ErrorKind::Characters->description(), $e->getMessage());
            self::assertStringNotContainsString('§', $e->getMessage());
        }
        self::assertSame('the check digit or check letter does not match', ErrorKind::Checksum->description());
        self::assertSame(
            [ErrorKind::Characters, ErrorKind::Length, ErrorKind::Checksum, ErrorKind::Date, ErrorKind::Structure],
            ErrorKind::cases(),
        );
        foreach (ErrorKind::cases() as $kind) {
            self::assertSame($kind->name, $kind->value);
        }
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    public function testChecksTheWeightedSum(): void
    {
        // Changing the last digit of a valid number breaks the multiple-of-11 sum.
        $this->expect('700000000000006', ErrorKind::Checksum);
        // A leading 3 is not a card type that is issued.
        $this->expect('300000000000005', ErrorKind::Structure);
    }

    public function testCoversWorkedCases(): void
    {
        $this->expect('70000000000000', ErrorKind::Length);
    }
}

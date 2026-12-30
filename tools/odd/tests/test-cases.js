
export const tests = [
    // Odd or Even

    {
        type: "parity",
        name: "even number",
        input: "2",
        expected: "Even Number!"
    },
    {
        type: "parity",
        name: "odd number",
        input: "3",
        expected: "Odd Number!"
    },
    {
        type: "parity",
        name: "zero",
        input: "0",
        expected: "Even Number!"
    },
    {
        type: "parity",
        name: "negative even number",
        input: "-4",
        expected: "Even Number!"
    },
    {
        type: "parity",
        name: "negative odd number",
        input: "-7",
        expected: "Odd Number!"
    },
    {
        type: "parity",
        name: "large even number",
        input: "1000000",
        expected: "Even Number!"
    },
    {
        type: "parity",
        name: "large odd number",
        input: "999999",
        expected: "Odd Number!"
    },
    {
        type: "parity",
        name: "decimal number",
        input: "2.5",
        expected: "Please enter an integer"
    },
    {
        type: "parity",
        name: "negative decimal number",
        input: "-3.5",
        expected: "Please enter an integer"
    },
    {
        type: "parity",
        name: "invalid input",
        input: "abc",
        expected: "Please enter an integer"
    },
    {
        type: "parity",
        name: "empty input",
        input: "",
        expected: "Please enter a number"
    },
    {
        type: "parity",
        name: "whitespace input",
        input: "   ",
        expected: "Please enter a number"
    },

    // Number Converter

    {
        type: "conversion",
        name: "decimal to binary",
        input: "255",
        base: "10",
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "decimal to octal",
        input: "64",
        base: "10",
        expected: [
            "Decimal: 64",
            "Binary: 1000000",
            "Octal: 100",
            "Hexadecimal: 40"
        ]
    },
    {
        type: "conversion",
        name: "decimal to hexadecimal",
        input: "4095",
        base: "10",
        expected: [
            "Decimal: 4095",
            "Binary: 111111111111",
            "Octal: 7777",
            "Hexadecimal: FFF"
        ]
    },
    {
        type: "conversion",
        name: "binary to decimal",
        input: "11111111",
        base: "2",
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "octal to decimal",
        input: "377",
        base: "8",
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "hexadecimal to decimal",
        input: "FF",
        base: "16",
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "zero conversion",
        input: "0",
        base: "10",
        expected: [
            "Decimal: 0",
            "Binary: 0",
            "Octal: 0",
            "Hexadecimal: 0"
        ]
    },
    {
        type: "conversion",
        name: "negative conversion",
        input: "-10",
        base: "10",
        expected: [
            "Decimal: -10",
            "Binary: -1010",
            "Octal: -12",
            "Hexadecimal: -A"
        ]
    },
    {
        type: "conversion",
        name: "large decimal conversion",
        input: "65535",
        base: "10",
        expected: [
            "Decimal: 65535",
            "Binary: 1111111111111111",
            "Octal: 177777",
            "Hexadecimal: FFFF"
        ]
    },
    {
        type: "conversion",
        name: "binary with leading zeros",
        input: "00001111",
        base: "2",
        expected: [
            "Decimal: 15",
            "Binary: 1111",
            "Octal: 17",
            "Hexadecimal: F"
        ]
    },
    {
        type: "conversion",
        name: "hexadecimal lowercase input",
        input: "ff",
        base: "16",
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "hexadecimal uppercase input",
        input: "ABC",
        base: "16",
        expected: [
            "Decimal: 2748",
            "Binary: 101010111100",
            "Octal: 5274",
            "Hexadecimal: ABC"
        ]
    },
    {
        type: "conversion",
        name: "negative binary conversion",
        input: "-1010",
        base: "2",
        expected: [
            "Decimal: -10",
            "Binary: -1010",
            "Octal: -12",
            "Hexadecimal: -A"
        ]
    },
    {
        type: "conversion",
        name: "invalid binary",
        input: "102",
        base: "2",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "invalid octal",
        input: "89",
        base: "8",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "invalid hexadecimal",
        input: "G1",
        base: "16",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "invalid decimal",
        input: "12A",
        base: "10",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "decimal input with letters",
        input: "ABC",
        base: "10",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "empty conversion",
        input: "",
        base: "10",
        expected: [
            "Decimal: -",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "whitespace conversion",
        input: "   ",
        base: "10",
        expected: [
            "Decimal: -",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },


    // Additional Number Converter Tests

    {
        type: "conversion",
        name: "decimal 42 conversion",
        input: "42",
        base: "10",
        expected: [
            "Decimal: 42",
            "Binary: 101010",
            "Octal: 52",
            "Hexadecimal: 2A"
        ]
    },
    {
        type: "conversion",
        name: "decimal 1000 conversion",
        input: "1000",
        base: "10",
        expected: [
            "Decimal: 1000",
            "Binary: 1111101000",
            "Octal: 1750",
            "Hexadecimal: 3E8"
        ]
    },
    {
        type: "conversion",
        name: "octal 1000 conversion",
        input: "1000",
        base: "8",
        expected: [
            "Decimal: 512",
            "Binary: 1000000000",
            "Octal: 1000",
            "Hexadecimal: 200"
        ]
    },
    {
        type: "conversion",
        name: "hexadecimal DEAD",
        input: "DEAD",
        base: "16",
        expected: [
            "Decimal: 57005",
            "Binary: 1101111010101101",
            "Octal: 157255",
            "Hexadecimal: DEAD"
        ]
    },
    {
        type: "conversion",
        name: "hexadecimal BEEF",
        input: "BEEF",
        base: "16",
        expected: [
            "Decimal: 48879",
            "Binary: 1011111011101111",
            "Octal: 137357",
            "Hexadecimal: BEEF"
        ]
    },
    {
        type: "conversion",
        name: "negative hexadecimal",
        input: "-FF",
        base: "16",
        expected: [
            "Decimal: -255",
            "Binary: -11111111",
            "Octal: -377",
            "Hexadecimal: -FF"
        ]
    },
    {
        type: "conversion",
        name: "maximum safe integer",
        input: "9007199254740991",
        base: "10",
        expected: [
            "Decimal: 9007199254740991",
            "Binary: 11111111111111111111111111111111111111111111111111111",
            "Octal: 377777777777777777",
            "Hexadecimal: 1FFFFFFFFFFFFF"
        ]
    },
    {
        type: "conversion",
        name: "integer beyond safe limit",
        input: "9007199254740992",
        base: "10",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "fractional decimal",
        input: "1.5",
        base: "10",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "negative zero",
        input: "-0",
        base: "10",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "multiple leading zeros",
        input: "00000000",
        base: "10",
        expected: [
            "Decimal: 0",
            "Binary: 0",
            "Octal: 0",
            "Hexadecimal: 0"
        ]
    },
    {
        type: "conversion",
        name: "whitespace around number",
        input: " 255 ",
        base: "10",
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "hexadecimal with prefix",
        input: "0xFF",
        base: "16",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },

    // Number Converter Stress Tests

    {
        type: "conversion",
        name: "large hexadecimal",
        input: "FFFFFFFF",
        base: "16",
        expected: [
            "Decimal: 4294967295",
            "Binary: 11111111111111111111111111111111",
            "Octal: 37777777777",
            "Hexadecimal: FFFFFFFF"
        ]
    },
    {
        type: "conversion",
        name: "large binary",
        input: "11111111111111111111111111111111",
        base: "2",
        expected: [
            "Decimal: 4294967295",
            "Binary: 11111111111111111111111111111111",
            "Octal: 37777777777",
            "Hexadecimal: FFFFFFFF"
        ]
    },
    {
        type: "conversion",
        name: "maximum safe integer from hexadecimal",
        input: "1FFFFFFFFFFFFF",
        base: "16",
        expected: [
            "Decimal: 9007199254740991",
            "Binary: 11111111111111111111111111111111111111111111111111111",
            "Octal: 377777777777777777",
            "Hexadecimal: 1FFFFFFFFFFFFF"
        ]
    },
    {
        type: "conversion",
        name: "maximum safe integer from binary",
        input: "11111111111111111111111111111111111111111111111111111",
        base: "2",
        expected: [
            "Decimal: 9007199254740991",
            "Binary: 11111111111111111111111111111111111111111111111111111",
            "Octal: 377777777777777777",
            "Hexadecimal: 1FFFFFFFFFFFFF"
        ]
    },
    {
        type: "conversion",
        name: "maximum safe integer plus one in hexadecimal",
        input: "20000000000000",
        base: "16",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "maximum safe integer plus one in binary",
        input: "100000000000000000000000000000000000000000000000000000",
        base: "2",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "invalid binary character",
        input: "10102",
        base: "2",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "invalid octal character",
        input: "128",
        base: "8",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "invalid hexadecimal symbol",
        input: "12G4",
        base: "16",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "decimal with plus sign",
        input: "+255",
        base: "10",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "decimal with leading zeros",
        input: "0000255",
        base: "10",
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "negative zero in hexadecimal",
        input: "-0",
        base: "16",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "hexadecimal with spaces",
        input: " FF ",
        base: "16",
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "binary with negative sign and leading zeros",
        input: "-00001010",
        base: "2",
        expected: [
            "Decimal: -10",
            "Binary: -1010",
            "Octal: -12",
            "Hexadecimal: -A"
        ]
    },
    {
        type: "conversion",
        name: "decimal scientific notation",
        input: "1e3",
        base: "10",
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "very very longahh zeros",
        input: "-" + "0".repeat(4000) + "1010",
        base: "2",
        expected: [
            "Decimal: -10",
            "Binary: -1010",
            "Octal: -12",
            "Hexadecimal: -A"
        ]
    },
    {
        type: "conversion",
        name: "decimal with many leading zeros",
        input: "00000000000000000042",
        base: 10,
        expected: [
            "Decimal: 42",
            "Binary: 101010",
            "Octal: 52",
            "Hexadecimal: 2A"
        ]
    },
    // Parity: leading zeros
    {
        type: "parity",
        name: "parity with leading zeros",
        input: "00004",
        expected: "Even Number!"
    },

    // Parity: negative zero
    {
        type: "parity",
        name: "negative zero",
        input: "-0",
        expected: "Even Number!"
    },

    // Parity: explicit plus sign
    {
        type: "parity",
        name: "positive number with plus sign",
        input: "+2",
        expected: "Even Number!"
    },

    // Parity: scientific notation
    {
        type: "parity",
        name: "scientific notation",
        input: "1e2",
        expected: "Please enter an integer"
    },

    // Parity: below minimum safe integer
    {
        type: "parity",
        name: "below minimum safe integer",
        input: "-9007199254740992",
        expected: "Please enter a whole number within the safe integer range!"
    },

    // Conversion: below minimum safe integer
    {
        type: "conversion",
        name: "below minimum safe integer",
        input: "-9007199254740992",
        base: 10,
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },

    // Conversion: sign only
    {
        type: "conversion",
        name: "only negative sign",
        input: "-",
        base: 10,
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },

    // Conversion: thousands of trailing zeros
    {
        type: "conversion",
        name: "very long trailing zeros",
        input: "1010" + "0".repeat(4000),
        base: 2,
        expected: [
            "Invalid number",
            "Binary: -",
            "Octal: -",
            "Hexadecimal: -"
        ]
    },
    {
        type: "conversion",
        name: "binary with many leading zeros",
        input: "0000000000000000001010",
        base: 2,
        expected: [
            "Decimal: 10",
            "Binary: 1010",
            "Octal: 12",
            "Hexadecimal: A"
        ]
    },
    {
        type: "conversion",
        name: "hexadecimal with leading zeros",
        input: "000000000000000000FF",
        base: 16,
        expected: [
            "Decimal: 255",
            "Binary: 11111111",
            "Octal: 377",
            "Hexadecimal: FF"
        ]
    },
    {
        type: "conversion",
        name: "only leading zeros",
        input: "00000000000000000000",
        base: 10,
        expected: [
            "Decimal: 0",
            "Binary: 0",
            "Octal: 0",
            "Hexadecimal: 0"
        ]
    },
    {
        type: "conversion",
        name: "negative number with leading zeros",
        input: "-00000042",
        base: 10,
        expected: [
            "Decimal: -42",
            "Binary: -101010",
            "Octal: -52",
            "Hexadecimal: -2A"
        ]
    }


];

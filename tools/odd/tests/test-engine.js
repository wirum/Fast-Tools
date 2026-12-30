import { tests } from "./test-cases.js";

window.testing = function () {
    let passed = 0;
    let failed = 0;

    for (const test of tests) {
        let actual;

        if (test.type === "parity") {
            document.getElementById("OddOrEven").value = test.input;

            oddOreven();

            actual = document.getElementById("result2").innerText;
        } else if (test.type === "conversion") {
            document.getElementById("numberInput").value = test.input;
            document.getElementById("fromBase").value = test.base;

            convertNumber();

            if (Array.isArray(test.expected)) {
                actual = [
                    document.getElementById("decimalResult").innerText,
                    document.getElementById("binaryResult").innerText,
                    document.getElementById("octalResult").innerText,
                    document.getElementById("hexResult").innerText
                ];
            } else {
                actual = document.getElementById("decimalResult").innerText;
            }

            const success = Array.isArray(test.expected)
                ? actual.every((value, index) => value === test.expected[index])
                : actual === test.expected;

            if (success) {
                passed++;
                console.log("PASS:", test.name);
            } else {
                failed++;
                console.error(
                    "FAIL:", test.name,
                    "| esperado:", test.expected,
                    "| recebido:", actual
                );
            }
        }
    }

    console.log(`Resumo: ${passed} passaram, ${failed} falharam`);
}
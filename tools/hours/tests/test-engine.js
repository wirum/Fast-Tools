import { tests } from "./test-cases.js";

window.testing = function () {
    let passed = 0;
    let failed = 0;

    for (const test of tests) {
        document.getElementById("firstTime").value = test.firstTime;
        document.getElementById("secondTime").value = test.secondTime;
        document.getElementById("operation").value = test.operation || "add";
        document.getElementById("calculate").click();

        addHours();

        const actual = document.getElementById("hoursResult").innerText;

        if (actual === test.expected) {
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

    console.log(`Resumo: ${passed} passaram, ${failed} falharam`);
};
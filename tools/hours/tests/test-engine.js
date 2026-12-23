import { tests } from "./test-cases.js";

window.testing = function () {
    let passed = 0;
    let failed = 0;

    for (const test of tests) {
        let actual;

        if (test.type === "time") {
            document.getElementById("timeInput").value = test.input;
            document.getElementById("timeFormat").value = test.targetFormat;

            convertTime();

            actual = document.getElementById("timeResult").innerText;
        } else if (test.type === "timezone") {
            const input = document.getElementById("timezoneInput");

            input.type = "datetime-local";
            input.value = test.input;

            document.getElementById("fromTimezone").value = test.fromTimezone;
            document.getElementById("toTimezone").value = test.toTimezone;

            convertTimezone();

            actual = document.getElementById("timezoneResult").innerText;
        } else {
            document.getElementById("firstTime").value = test.firstTime;
            document.getElementById("secondTime").value = test.secondTime;
            document.getElementById("operation").value = test.operation || "add";

            addHours();

            actual = document.getElementById("hoursResult").innerText;
        }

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
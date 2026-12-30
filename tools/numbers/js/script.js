
function oddOreven() {
    const input = document.getElementById("OddOrEven").value.trim();
    const result = document.getElementById("result2");

    if (input === "") {
        result.textContent = "Please enter a number";
        return;
    }

    if (!/^[+-]?\d+$/.test(input)) {
        result.textContent = "Please enter an integer";
        return;
    }

    const value = Number(input);

    if (!Number.isSafeInteger(value)) {
        result.textContent = "Please enter a whole number within the safe integer range!";
        return;
    }

    result.textContent = value % 2 === 0 ? "Even Number!" : "Odd Number!";
}


function convertNumber() {
    const input = document.getElementById("numberInput").value.trim();
    const base = Number(document.getElementById("fromBase").value);

    const decimalResult = document.getElementById("decimalResult");
    const binaryResult = document.getElementById("binaryResult");
    const octalResult = document.getElementById("octalResult");
    const hexResult = document.getElementById("hexResult");

    if (input === "") {
        decimalResult.textContent = "Decimal: -";
        binaryResult.textContent = "Binary: -";
        octalResult.textContent = "Octal: -";
        hexResult.textContent = "Hexadecimal: -";
        return;
    }

    console.log("Input:", input);
    console.log("Base:", base);
    console.log("Select value:", document.getElementById("fromBase").value);

    const number = parseInt(input, base);
    const normalizedInput = input.replace(/^(-?)0+(?=.)/, "$1");

    if (!Number.isSafeInteger(number) || number.toString(base).toLowerCase() !== normalizedInput.toLowerCase()) {
        decimalResult.textContent = "Invalid number";
        binaryResult.textContent = "Binary: -";
        octalResult.textContent = "Octal: -";
        hexResult.textContent = "Hexadecimal: -";
        return;
    }

    decimalResult.textContent = `Decimal: ${number}`;
    binaryResult.textContent = `Binary: ${number.toString(2)}`;
    octalResult.textContent = `Octal: ${number.toString(8)}`;
    hexResult.textContent = `Hexadecimal: ${number.toString(16).toUpperCase()}`;
}

document.getElementById("convertButton").addEventListener("click", convertNumber);

document.getElementById("copyResultsButton").addEventListener("click", async () => {
    const results = [
        document.getElementById("decimalResult").textContent,
        document.getElementById("binaryResult").textContent,
        document.getElementById("octalResult").textContent,
        document.getElementById("hexResult").textContent
    ];

    const status = document.getElementById("copyStatus");

    if (results.some(result => result.includes("-") || result.includes("Invalid"))) {
        status.textContent = "No valid results to copy!";
        return;
    }

    const text = results.join("\n");

    try {
        await navigator.clipboard.writeText(text);
        status.textContent = "Copied to clipboard!";
    } catch (error) {
        status.textContent = "Unable to copy results.";
    }
});

document.getElementById("clearAllButton").addEventListener("click", () => {
    document.getElementById("OddOrEven").value = "";
    document.getElementById("result2").textContent = "Type in a number";

    document.getElementById("numberInput").value = "";

    document.getElementById("decimalResult").textContent = "Decimal: ";
    document.getElementById("binaryResult").textContent = "Binary: ";
    document.getElementById("octalResult").textContent = "Octal: ";
    document.getElementById("hexResult").textContent = "Hexadecimal: ";

    document.getElementById("copyStatus").textContent = "";
    document.getElementById("clearStatus").textContent = "Fields cleared!";
});


// Festive theme: December 1st to 27th
document.addEventListener("DOMContentLoaded", () => {
    const now = new Date();

    if (now.getMonth() === 11 && now.getDate() <= 27) {
        document.querySelector('link[href="css/style.css"]').href = "festive/jolly.css";
        document.querySelector(".christmas-hat").hidden = false;
    }
});
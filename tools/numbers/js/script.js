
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


// Festive theme: December 1st to 27th
document.addEventListener("DOMContentLoaded", () => {
    const now = new Date();

    if (now.getMonth() === 11 && now.getDate() <= 27) {
        document.querySelector('link[href="css/style.css"]').href = "festive/jolly.css";
        document.querySelector(".christmas-hat").hidden = false;
    }
});
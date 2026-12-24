function oddOreven() {
    const input = document.getElementById("OddOrEven").value.trim();
    const result = document.getElementById("result2");
    const value = Number(input);
    if (!/^[+-]?\d+$/.test(input) || !Number.isSafeInteger(value)) {
        result.textContent = "Please enter a whole number within the safe integer range!";
        return;
    }
    result.textContent = value % 2 === 0 ? "Even Number!" : "Odd Number!";
}

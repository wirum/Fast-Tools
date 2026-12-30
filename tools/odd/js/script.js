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

// Festive theme: December 1st to 27th
document.addEventListener("DOMContentLoaded", () => {
    const now = new Date();

    if (now.getMonth() === 11 && now.getDate() <= 27) {
        document.querySelector('link[href="css/style.css"]').href = "css/jolly.css";
        document.querySelector(".christmas-hat").hidden = false;
    }
});
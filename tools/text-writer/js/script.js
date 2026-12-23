
const textInput = document.querySelector("#textInput");
const exportButton = document.querySelector("#exportText");
const charCount = document.querySelector("#charCount");
const paragraphCount = document.querySelector("#paragraphCount");
const lineCount = document.querySelector("#lineCount");

exportButton.addEventListener("click", () => {
    const text = textInput.value;

    const blob = new Blob([text], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "document.txt";

    link.click();

    URL.revokeObjectURL(url);
});

textInput.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
        event.preventDefault();

        document.execCommand("insertText", false, "    "); // TODO: Replace deprecated execCommand with a modern undo-compatible solution
    }
});

exportButton.addEventListener("click", () => {
    const text = textInput.value;

    const blob = new Blob([text], {
        type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "document.txt";

    link.click();

    URL.revokeObjectURL(url);
});

textInput.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
        event.preventDefault();

        document.execCommand("insertText", false, "    ");
    }
});

function updateStats() {
    const text = textInput.value;

    let characters = text.length;
    let paragraphs = 0;
    let lines = 0;

    if (text.trim().length > 0) {
        paragraphs = text.trim().split(/\n\s*\n/).length;
        lines = text.split("\n").length;
    }

    charCount.textContent = `${characters} characters`;
    paragraphCount.textContent = `${paragraphs} paragraphs`;
    lineCount.textContent = `${lines} lines`;
}

textInput.addEventListener("input", updateStats);

updateStats();

const fileOnLink = document.querySelector(".TextWriter-promo a");

// Send editor content to FileOn
fileOnLink.addEventListener("click", () => {
    const text = textInput.value;

    localStorage.setItem("fileon:incoming-text", text);

    console.log("[Text Writer] Text saved:", text);
});

const focusModeButton = document.querySelector("#focusMode");
const exitFocusModeButton = document.querySelector("#exitFocusMode");

focusModeButton.addEventListener("click", () => {
    document.body.classList.add("focus-mode");
});

exitFocusModeButton.addEventListener("click", () => {
    document.body.classList.remove("focus-mode");
});

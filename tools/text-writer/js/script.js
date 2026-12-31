const textInput = document.querySelector("#textInput");
const exportButton = document.querySelector("#exportText");
const copyButton = document.querySelector("#copyText");
const charCount = document.querySelector("#charCount");
const wordCount = document.querySelector("#wordCount");
const paragraphCount = document.querySelector("#paragraphCount");
const lineCount = document.querySelector("#lineCount");
const uppercaseButton = document.querySelector("#uppercaseText");
const lowercaseButton = document.querySelector("#lowercaseText");
const formatCaseButton = document.querySelector("#formatCaseText");

function transformText(transform) {
    const start = textInput.selectionStart;
    const end = textInput.selectionEnd;

    const selectedText = textInput.value.substring(start, end);
    const text = start !== end ? selectedText : textInput.value;

    const transformedText = transform(text);

    if (start !== end) {
        textInput.setRangeText(transformedText, start, end, "select");
    } else {
        textInput.value = transformedText;
        textInput.setSelectionRange(start, start);
    }

    textInput.dispatchEvent(new Event("input"));
}

uppercaseButton.addEventListener("click", () => {
    transformText((text) => text.toUpperCase());
});

lowercaseButton.addEventListener("click", () => {
    transformText((text) => text.toLowerCase());
});

formatCaseButton.addEventListener("click", () => {
    transformText((text) => {
        return text.replace(/(^|\s)\S/g, (char) => char.toUpperCase());
    });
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

copyButton.addEventListener("click", async () => {
    await navigator.clipboard.writeText(textInput.value);

    copyButton.textContent = "Copied!";

    setTimeout(() => {
        copyButton.textContent = "Copy text";
    }, 1500);
});

textInput.addEventListener("keydown", (event) => {
    if (event.key === "Tab") {
        event.preventDefault();

        document.execCommand("insertText", false, "    "); // TODO: Replace deprecated execCommand with a modern undo-compatible solution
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
    wordCount.textContent = `${text.trim() ? text.trim().split(/\s+/).length : 0} words`;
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

});

const focusModeButton = document.querySelector("#focusMode");
const exitFocusModeButton = document.querySelector("#exitFocusMode");

focusModeButton.addEventListener("click", () => {
    document.body.classList.add("focus-mode");
});

exitFocusModeButton.addEventListener("click", () => {
    document.body.classList.remove("focus-mode");
});

const HEARTBEAT_INTERVAL = 1000; // 1 second
const IDLE_TIMEOUT = 60000; // 1 minute

let totalUsageTime = 0;
let sessionUsageTime = 0;

let lastActivityAt = 0;
let lastHeartbeatAt = 0;
let isTracking = false;

const savedUsage = Number(localStorage.getItem("textWriter:usage"));

if (Number.isFinite(savedUsage) && savedUsage >= 0) {
    totalUsageTime = savedUsage;
}

document.querySelector("#usageTime").textContent = formatUsageTime(totalUsageTime);

function registerActivity() {
    const now = Date.now();

    lastActivityAt = now;

    if (!isTracking && !document.hidden) {
        isTracking = true;
        lastHeartbeatAt = now;
    }
}

function updateHeartbeat() {
    if (!isTracking || document.hidden) {
        return;
    }

    const now = Date.now();
    const elapsed = Math.min(now - lastHeartbeatAt, HEARTBEAT_INTERVAL);

    totalUsageTime += elapsed;
    sessionUsageTime += elapsed;

    lastHeartbeatAt = now;

    if (now - lastActivityAt > IDLE_TIMEOUT) {
        isTracking = false;
    }

    localStorage.setItem("textWriter:usage", totalUsageTime);

    document.querySelector("#usageTime").textContent = formatUsageTime(totalUsageTime);
    updateReport();
}

const activityEvents = ["keydown", "input", "pointerdown", "scroll"];

activityEvents.forEach((event) => {
    // capture = true: "scroll" does not bubble up from the textarea
    document.addEventListener(event, registerActivity, true);
});

document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
        isTracking = false;
    }
});

setInterval(updateHeartbeat, HEARTBEAT_INTERVAL);

function formatUsageTime(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m used`;
    }

    return `${minutes}m used`;
}

const TEXT_STORAGE_KEY = "textWriter:content";

const savedText = localStorage.getItem(TEXT_STORAGE_KEY);

if (savedText !== null) {
    textInput.value = savedText;
}

updateStats();

textInput.addEventListener("input", () => {
    localStorage.setItem(TEXT_STORAGE_KEY, textInput.value);
});

function textStatus() {
    const text = textInput.value;
    const trimmed = text.trim();

    return {
        editor: {
            characters: text.length,
            words: trimmed ? trimmed.split(/\s+/).length : 0,
            paragraphs: trimmed ? trimmed.split(/\n\s*\n/).length : 0,
            lines: text.length ? text.split("\n").length : 0
        },
        usage: {
            total: totalUsageTime,
            session: sessionUsageTime,
            tracking: isTracking
        }
    };
}

function updateReport() {
    const report = textStatus();
    const content = document.querySelector("#writerReportContent");
    content.textContent = [
        `Characters: ${report.editor.characters}`,
        `Words: ${report.editor.words}`,
        `Paragraphs: ${report.editor.paragraphs}`,
        `Lines: ${report.editor.lines}`,
        `Session: ${Math.floor(report.usage.session / 1000)}s`,
        `Total: ${Math.floor(report.usage.total / 1000)}s`,
        `Tracking: ${report.usage.tracking ? "active" : "paused"}`
    ].join("\n");
}

textInput.addEventListener("input", updateReport);
document.querySelector("#writerReport").addEventListener("toggle", updateReport);
updateReport();
window.textStatus = textStatus;

// Apply festive theme during the holiday season (December 1st to December 27th)

const now = new Date();

if (now.getMonth() === 11 && now.getDate() <= 27) {
    document.querySelector('link[href="./style.css"]').href = './festive/jolly.css';
}
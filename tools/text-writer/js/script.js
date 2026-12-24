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
    console.log(`[Text Writer] Total: ${Math.floor(totalUsageTime / 60000)} min | Session: ${Math.floor(sessionUsageTime / 60000)} min`);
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

textInput.addEventListener("input", () => {
    localStorage.setItem(TEXT_STORAGE_KEY, textInput.value);
});

function textStatus() {
    const text = textInput.value;

    const characters = text.length;
    const words = text.trim().length > 0
        ? text.trim().split(/\s+/).length
        : 0;

    const paragraphs = text.trim().length > 0
        ? text.trim().split(/\n\s*\n/).length
        : 0;

    const lines = text.length > 0
        ? text.split("\n").length
        : 0;

    const localStorageData = {};

    Object.keys(localStorage).forEach(key => {
        const value = localStorage.getItem(key);

        try {
            localStorageData[key] = JSON.parse(value);
        }
        catch {
            localStorageData[key] = value;
        }
    });

    const report = {
        editor: {
            characters,
            words,
            paragraphs,
            lines
        },

        usage: {
            total: totalUsageTime,
            session: sessionUsageTime,
            tracking: isTracking
        },

        localStorage: localStorageData
    };

    console.group("Text Writer Status Report");

    console.log("Editor Statistics:");
    console.table(report.editor);

    console.log("Usage Statistics:");
    console.table(report.usage);

    console.log("Current localStorage:");
    console.table(
        Object.entries(localStorageData).map(([key, value]) => ({
            key,
            value: typeof value === "object"
                ? JSON.stringify(value)
                : value
        }))
    );

    console.log("Complete Report:", report);

    console.groupEnd();

    return report;
}

window.textStatus = textStatus;
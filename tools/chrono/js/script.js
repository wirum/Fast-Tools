import {
    renderIcons
} from "./utils/ui-utils.js";

import "./clock.js";

import "./seasonal.js";

import "./alarm.js";

import {
    toggleStopwatch,
    resetStopwatch,
    markLap,
    toggleLapHistory,
    setStopwatchCallbacks,
    restoreLapHistory,
    isStopwatchRunning
} from "./stopwatch.js";

import {
    setTimerCallbacks,
    timerToggle,
    timerReset,
    isTimerRunning,
    isTimerPaused,
    setupTimerListeners
} from "./timer.js";

import {
    setPomodoroCallbacks,
    togglePomodoro,
    resetPomodoro,
    isPomodoroRunning
} from "./pomodoro.js";

let currentTitle = null;
setStopwatchCallbacks(
    refreshTabOwner,
    () => currentTitle
);
let activeModule = "stopwatch";

setTimerCallbacks(
    refreshTabOwner,
    (module) => {
        activeModule = module;
    },
    () => currentTitle
);

setPomodoroCallbacks(
    refreshTabOwner,
    (module) => {
        activeModule = module;
    },
    () => currentTitle
);

setupTimerListeners();

renderIcons();

restoreLapHistory();

if (copyStopwatch && timeDisplay) {
    copyStopwatch.addEventListener("click", async () => {
        const time = timeDisplay.textContent.trim();

        try {
            await navigator.clipboard.writeText(time);

            copyStopwatch.title = "Copied!";
            copyStopwatch.setAttribute("aria-label", "Stopwatch time copied!");

            setTimeout(() => {
                copyStopwatch.title = "Copy stopwatch time";
                copyStopwatch.setAttribute("aria-label", "Copy stopwatch time");
            }, 1500);
        } catch {
            copyStopwatch.title = "Failed to copy";
        }
    });
}

function refreshTabOwner() {
    if (isStopwatchRunning()) {
        currentTitle = "stopwatch";
    }
    else if (isTimerRunning()) {
        currentTitle = "timer";
    }
    else if (isPomodoroRunning()) {
        currentTitle = "pomodoro";
    }
    else if (isTimerPaused()) {
        currentTitle = "timer";
        const formatted = document.getElementById("timerTime").textContent;
        document.title = `(${formatted.slice(0, -3)}) Timer - Chrono`;
    }
    else {
        currentTitle = null;
        document.title = "Chrono";
    }
}

document.addEventListener("keydown", (key) => {

    if (["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
        return;
    }

    if (key.code === "Space") {
        key.preventDefault();

        if (activeModule === "stopwatch") {
            toggleStopwatch();
        }
        else if (activeModule === "timer") {
            timerToggle();
        }
        else if (activeModule === "pomodoro") {
            togglePomodoro();
        }
        else {
            toggleStopwatch();
        }
    }
    if (key.code === "KeyR" && !key.ctrlKey && !key.altKey && !key.shiftKey) {
        if (activeModule === "stopwatch") {
            resetStopwatch();
        }
        else if (activeModule === "timer") {
            timerReset();
        }
        else if (activeModule === "pomodoro") {
            resetPomodoro();
        }
        else {
            resetStopwatch();
        }
    }
})

window.toggleStopwatch = toggleStopwatch;
window.resetStopwatch = resetStopwatch;
window.markLap = markLap;
window.toggleLapHistory = toggleLapHistory;

// Apply festive theme during the holiday season (December 1st to December 27th)
// this is modular for other tools.

const now = new Date();

if (now.getMonth() === 11 && now.getDate() <= 27) {
    document.querySelector('link[href="css/style.css"]').href = 'css/festive/jolly.css';
    document.querySelector('.christmas-hat').hidden = false;
    document.querySelector('.xmas-clock').hidden = false;
    document.querySelector('.title-icon').innerHTML = '<i data-lucide="tree-pine" class="title-icon" aria-hidden="true"></i>';

    lucide.createIcons();
}
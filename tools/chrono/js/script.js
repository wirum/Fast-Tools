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
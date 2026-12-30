import { formatDuration, universalInputParser } from "./utils/time-utils.js";
import { setButtonState } from "./utils/ui-utils.js";
import { playAlarm } from "./utils/audio-utils.js";

let timerInitial = 0;
let timerRemaining = 0;
let timerEndTime = 0;
let timerInterval = null;
let timerRunning = false;
let timerPaused = false;
const TIMER_STORAGE_KEY = "chrono-last-timer-duration";

function saveTimerDuration() {
    localStorage.setItem(TIMER_STORAGE_KEY, String(timerInitial));
}

let getCurrentTitle = () => null;
let refreshTabOwner = () => { };
let setActiveModule = () => { };

export function setTimerCallbacks(refreshCallback, moduleCallback, titleCallback) {
    refreshTabOwner = refreshCallback;
    setActiveModule = moduleCallback;
    getCurrentTitle = titleCallback;
}

function updateTimerDisplay() {
    const total = Math.round(timerRemaining * 1000);
    const formatted = formatDuration(total, true);

    document.getElementById("timerTime").textContent = formatted;
    if (getCurrentTitle() === "timer") {
        document.title = `(${formatted.slice(0, -3)}) Timer - Chrono`;
    }
}

function updateTimer() {
    const timeLeft = timerEndTime - Date.now();

    timerRemaining = Math.max(0, timeLeft / 1000);
    updateTimerDisplay();

    if (timeLeft <= 0) {
        playAlarm();
        timerPaused = false;
        stopTimer();
    }
}

function stopTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerRunning = false;
    setButtonState(document.getElementById("timerToggle"), "play", "Start timer");
    refreshTabOwner();
}

function timerClear() {
    timerPaused = false;
    stopTimer();
    timerInitial = 0;
    timerRemaining = 0;
    timerEndTime = 0;
    localStorage.removeItem(TIMER_STORAGE_KEY);
    document.getElementById("timerSecondaryInput").value = '';
    if (getCurrentTitle() === "timer") {
        refreshTabOwner();
    }
    updateTimerDisplay();
}

export function timerReset() {
    timerPaused = false;
    if (timerRunning) {
        stopTimer();
    }

    timerRemaining = timerInitial;

    if (getCurrentTitle() === "timer") {
        refreshTabOwner();
    }

    updateTimerDisplay();
}

export function timerToggle() {
    setActiveModule("timer");
    if (timerRunning) {
        timerRemaining = Math.max(0, (timerEndTime - Date.now()) / 1000);
        timerPaused = timerRemaining > 0;
        stopTimer();

        if (getCurrentTitle() === "timer") {
            refreshTabOwner();
        }
    }
    else {
        if (timerRemaining <= 0) {
            return;
        }
        timerPaused = false;
        timerEndTime = Date.now() + timerRemaining * 1000;
        timerRunning = true;
        timerInterval = setInterval(updateTimer, 50);
        setButtonState(document.getElementById("timerToggle"), "pause", "Pause timer");
        refreshTabOwner();
    }
    updateTimerDisplay();
}

export function isTimerRunning() {
    return timerRunning;
}

export function isTimerPaused() {
    return timerPaused;
}

export function setupTimerListeners() {
    const timerSet = document.getElementById("timerSet");
    const timerInput = document.getElementById("timerSecondaryInput");

    timerInput.addEventListener("input", () => timerInput.setCustomValidity(""));

    timerSet.addEventListener("click", () => {
        const input = timerInput.value;
        let seconds = universalInputParser(input);

        if (seconds === null || seconds <= 0) {
            timerInput.setCustomValidity("Enter a positive duration, such as 5m or 00:00:05.");
            timerInput.reportValidity();
            return;
        }

        setActiveModule("timer");
        timerRemaining = seconds;
        timerInitial = seconds;

        saveTimerDuration();

        if (timerRunning) {
            timerEndTime = Date.now() + timerRemaining * 1000;
        }

        updateTimerDisplay();
    });

    const minuteButtons = document.querySelectorAll("[data-minutes]");

    minuteButtons.forEach(button => {
        button.addEventListener("click", () => {
            timerRemaining = Math.max(0, timerRemaining + Number(button.dataset.minutes) * 60);
            timerInitial = Math.max(0, timerInitial + Number(button.dataset.minutes) * 60);

            saveTimerDuration();

            if (timerRunning) {
                timerEndTime = Date.now() + timerRemaining * 1000;
            } else if (timerPaused && timerRemaining === 0) {
                timerPaused = false;
                refreshTabOwner();
            }

            updateTimerDisplay();
        });
    });

    document.getElementById("timerToggle").addEventListener("click", timerToggle);

    document.getElementById("timerReset").addEventListener("click", timerReset);

    document.getElementById("timerClear").addEventListener("click", timerClear);

    const savedDuration = Number(localStorage.getItem(TIMER_STORAGE_KEY));

    if (Number.isFinite(savedDuration) && savedDuration > 0) {
        timerInitial = savedDuration;
        timerRemaining = savedDuration;
    }

    updateTimerDisplay();
}
